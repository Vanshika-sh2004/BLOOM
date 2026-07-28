"""Lightweight, dependency-free security helpers.

Provides:
- An in-memory sliding-window rate limiter (per client IP + endpoint).
- Security response headers.
- A restricted CORS configuration driven by env vars.
- A request body size cap.

No external packages are required, so this works on the locked-down network.
For a multi-process/production deployment, swap the in-memory limiter for a
Redis-backed one (e.g. Flask-Limiter).
"""

import os
import time
from collections import defaultdict, deque
from functools import wraps

from flask import jsonify, request

# endpoint+ip -> deque[timestamps]
_HITS = defaultdict(deque)

# Cap request bodies to protect against abuse (1 MB).
MAX_CONTENT_LENGTH = 1 * 1024 * 1024


def _client_ip():
    # Respect the first proxy hop if present, else remote_addr.
    fwd = request.headers.get("X-Forwarded-For", "")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.remote_addr or "unknown"


def rate_limit(max_requests, per_seconds):
    """Allow at most `max_requests` within a rolling `per_seconds` window."""

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            key = f"{fn.__name__}:{_client_ip()}"
            now = time.time()
            window_start = now - per_seconds
            hits = _HITS[key]
            while hits and hits[0] < window_start:
                hits.popleft()
            if len(hits) >= max_requests:
                retry = int(per_seconds - (now - hits[0])) + 1
                resp = jsonify(
                    {"error": "Too many requests. Please slow down and try again."}
                )
                resp.status_code = 429
                resp.headers["Retry-After"] = str(max(retry, 1))
                return resp
            hits.append(now)
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def _allowed_origins():
    raw = os.environ.get(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    )
    return [o.strip() for o in raw.split(",") if o.strip()]


def apply_security(app):
    app.config["MAX_CONTENT_LENGTH"] = MAX_CONTENT_LENGTH
    origins = _allowed_origins()

    @app.after_request
    def _set_headers(resp):
        # Restrict CORS to known origins instead of "*".
        origin = request.headers.get("Origin")
        if origin in origins:
            resp.headers["Access-Control-Allow-Origin"] = origin
            resp.headers["Vary"] = "Origin"
            resp.headers["Access-Control-Allow-Credentials"] = "true"
            resp.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
            resp.headers["Access-Control-Allow-Methods"] = (
                "GET, POST, PUT, DELETE, OPTIONS"
            )

        # Hardening headers.
        resp.headers["X-Content-Type-Options"] = "nosniff"
        resp.headers["X-Frame-Options"] = "DENY"
        resp.headers["Referrer-Policy"] = "no-referrer"
        resp.headers["X-XSS-Protection"] = "1; mode=block"
        resp.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        # Only send HSTS when served over HTTPS.
        if request.is_secure:
            resp.headers["Strict-Transport-Security"] = (
                "max-age=31536000; includeSubDomains"
            )
        return resp

    @app.errorhandler(413)
    def _too_large(_e):
        return jsonify({"error": "Request payload too large."}), 413

    return app
