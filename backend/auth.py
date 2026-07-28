import uuid
from datetime import datetime, timedelta
from functools import wraps

import jwt
from flask import current_app, jsonify, request

from models import User

TOKEN_TTL = timedelta(days=7)
ISSUER = "bloom-women-health"


def generate_token(user):
    now = datetime.utcnow()
    payload = {
        "sub": user.id,
        "role": user.role,
        "iat": now,
        "nbf": now,
        "exp": now + TOKEN_TTL,
        "iss": ISSUER,
        "jti": uuid.uuid4().hex,
    }
    return jwt.encode(payload, current_app.config["SECRET_KEY"], algorithm="HS256")


def decode_token(token):
    # Pin the algorithm and require standard claims to prevent tampering
    # (e.g. the "alg: none" attack) and stale tokens.
    return jwt.decode(
        token,
        current_app.config["SECRET_KEY"],
        algorithms=["HS256"],
        issuer=ISSUER,
        options={"require": ["exp", "iat", "sub", "iss"]},
    )


def _get_user_from_request():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header.split(" ", 1)[1].strip()
    try:
        payload = decode_token(token)
    except jwt.PyJWTError:
        return None
    return User.query.get(payload.get("sub"))


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = _get_user_from_request()
        if user is None:
            return jsonify({"error": "Authentication required"}), 401
        request.current_user = user
        return fn(*args, **kwargs)

    return wrapper


def doctor_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = _get_user_from_request()
        if user is None:
            return jsonify({"error": "Authentication required"}), 401
        if user.role != "doctor":
            return jsonify({"error": "Doctor access required"}), 403
        request.current_user = user
        return fn(*args, **kwargs)

    return wrapper
