import os
import re
from datetime import date, datetime, timedelta

from flask import Flask, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

from ai_service import ai_enabled, chat as ai_chat
from auth import doctor_required, generate_token, login_required
from security import apply_security, rate_limit
from content_data import BLOGS, WELLNESS_TIPS, WOMEN_FACTS, get_blog
from foods_data import search_foods
from models import (
    Answer,
    FoodLog,
    MoodLog,
    PeriodLog,
    Question,
    Reminder,
    User,
    WaterLog,
    WeightLog,
    db,
)

VALID_CATEGORIES = ("question", "advice", "general")


def validate_password(password):
    if len(password) < 8:
        return "Password must be at least 8 characters long"
    if not re.search(r"[A-Za-z]", password):
        return "Password must contain at least one letter"
    if not re.search(r"\d", password):
        return "Password must contain at least one number"
    return None


def _load_dotenv(base_dir):
    """Minimal .env loader (no external dependency)."""
    path = os.path.join(base_dir, ".env")
    if not os.path.exists(path):
        return
    with open(path, "r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, value = line.partition("=")
            key, value = key.strip(), value.strip().strip('"').strip("'")
            os.environ.setdefault(key, value)


def create_app():
    app = Flask(__name__)
    base_dir = os.path.abspath(os.path.dirname(__file__))
    _load_dotenv(base_dir)
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-change-me")
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(
        base_dir, "women_health.db"
    )
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    if app.config["SECRET_KEY"] == "dev-secret-change-me":
        app.logger.warning(
            "Using the default SECRET_KEY. Set a strong SECRET_KEY env var in production."
        )

    # CORS is handled inside apply_security() with an origin allow-list,
    # so we don't enable the wildcard Flask-CORS default.
    apply_security(app)
    db.init_app(app)

    with app.app_context():
        db.create_all()

    register_routes(app)
    return app


def _parse_date(value, default=None):
    if not value:
        return default
    return datetime.strptime(value, "%Y-%m-%d").date()


def _top_symptoms(mood_logs, limit=3):
    counts = {}
    for m in mood_logs:
        for s in (m.symptoms or "").split(","):
            s = s.strip()
            if s:
                counts[s] = counts.get(s, 0) + 1
    return [s for s, _ in sorted(counts.items(), key=lambda x: -x[1])[:limit]]


def _offline_insights(summary):
    lines = ["Here's a quick look at your recent wellness:"]
    if summary["water_ml_today"] < 2000:
        lines.append(
            f"- You've had {summary['water_ml_today']}ml of water today \u2014 "
            "try to reach around 2000\u20132500ml."
        )
    else:
        lines.append("- Great hydration today, keep it up!")
    moods = summary["recent_moods"]
    if moods:
        avg = sum(moods) / len(moods)
        if avg < 3:
            lines.append("- Your recent mood has been low \u2014 be gentle with yourself and rest.")
        else:
            lines.append("- Your mood has been steady lately \u2014 wonderful.")
    if summary["common_symptoms"]:
        lines.append(
            "- Frequent symptoms: "
            + ", ".join(summary["common_symptoms"])
            + ". Tracking these helps spot patterns."
        )
    lines.append("(Enable the AI assistant with an API key for personalised insights.)")
    return "\n".join(lines)


def register_routes(app):
    # ---------- Auth ----------
    @app.post("/api/register")
    @rate_limit(10, 60)
    def register():
        data = request.get_json(force=True)
        username = (data.get("username") or "").strip()
        password = data.get("password") or ""
        role = data.get("role", "user")
        if role not in ("user", "doctor"):
            role = "user"
        if not username or not password:
            return jsonify({"error": "username and password required"}), 400
        if len(username) < 3:
            return jsonify({"error": "username must be at least 3 characters"}), 400
        pw_error = validate_password(password)
        if pw_error:
            return jsonify({"error": pw_error}), 400
        if User.query.filter_by(username=username).first():
            return jsonify({"error": "username already taken"}), 409
        user = User(
            username=username,
            password_hash=generate_password_hash(password),
            role=role,
        )
        db.session.add(user)
        db.session.commit()
        return jsonify({"token": generate_token(user), "user": user.to_dict()}), 201

    @app.post("/api/login")
    @rate_limit(10, 60)
    def login():
        data = request.get_json(force=True)
        username = (data.get("username") or "").strip()
        password = data.get("password") or ""
        user = User.query.filter_by(username=username).first()
        if not user or not check_password_hash(user.password_hash, password):
            return jsonify({"error": "invalid credentials"}), 401
        return jsonify({"token": generate_token(user), "user": user.to_dict()})

    @app.get("/api/me")
    @login_required
    def me():
        return jsonify(request.current_user.to_dict())

    # ---------- Food logs ----------
    @app.get("/api/food")
    @login_required
    def list_food():
        day = _parse_date(request.args.get("date"), date.today())
        logs = (
            FoodLog.query.filter_by(user_id=request.current_user.id, log_date=day)
            .order_by(FoodLog.created_at.desc())
            .all()
        )
        total = sum(l.calories for l in logs)
        return jsonify({"items": [l.to_dict() for l in logs], "total_calories": total})

    @app.post("/api/food")
    @login_required
    def add_food():
        data = request.get_json(force=True)
        log = FoodLog(
            user_id=request.current_user.id,
            name=(data.get("name") or "").strip(),
            calories=int(data.get("calories") or 0),
            log_date=_parse_date(data.get("date"), date.today()),
        )
        if not log.name:
            return jsonify({"error": "name required"}), 400
        db.session.add(log)
        db.session.commit()
        return jsonify(log.to_dict()), 201

    @app.delete("/api/food/<int:item_id>")
    @login_required
    def delete_food(item_id):
        log = FoodLog.query.filter_by(
            id=item_id, user_id=request.current_user.id
        ).first_or_404()
        db.session.delete(log)
        db.session.commit()
        return jsonify({"ok": True})

    # ---------- Water logs ----------
    @app.get("/api/water")
    @login_required
    def list_water():
        day = _parse_date(request.args.get("date"), date.today())
        logs = (
            WaterLog.query.filter_by(user_id=request.current_user.id, log_date=day)
            .order_by(WaterLog.created_at.desc())
            .all()
        )
        total = sum(l.amount_ml for l in logs)
        return jsonify({"items": [l.to_dict() for l in logs], "total_ml": total})

    @app.post("/api/water")
    @login_required
    def add_water():
        data = request.get_json(force=True)
        log = WaterLog(
            user_id=request.current_user.id,
            amount_ml=int(data.get("amount_ml") or 0),
            log_date=_parse_date(data.get("date"), date.today()),
        )
        if log.amount_ml <= 0:
            return jsonify({"error": "amount_ml must be positive"}), 400
        db.session.add(log)
        db.session.commit()
        return jsonify(log.to_dict()), 201

    @app.delete("/api/water/<int:item_id>")
    @login_required
    def delete_water(item_id):
        log = WaterLog.query.filter_by(
            id=item_id, user_id=request.current_user.id
        ).first_or_404()
        db.session.delete(log)
        db.session.commit()
        return jsonify({"ok": True})

    # ---------- Period logs ----------
    @app.get("/api/periods")
    @login_required
    def list_periods():
        logs = (
            PeriodLog.query.filter_by(user_id=request.current_user.id)
            .order_by(PeriodLog.start_date.desc())
            .all()
        )
        return jsonify({"items": [l.to_dict() for l in logs]})

    @app.post("/api/periods")
    @login_required
    def add_period():
        data = request.get_json(force=True)
        start = _parse_date(data.get("start_date"))
        if not start:
            return jsonify({"error": "start_date required"}), 400
        log = PeriodLog(
            user_id=request.current_user.id,
            start_date=start,
            end_date=_parse_date(data.get("end_date")),
            symptoms=(data.get("symptoms") or "").strip(),
        )
        db.session.add(log)
        db.session.commit()
        return jsonify(log.to_dict()), 201

    @app.delete("/api/periods/<int:item_id>")
    @login_required
    def delete_period(item_id):
        log = PeriodLog.query.filter_by(
            id=item_id, user_id=request.current_user.id
        ).first_or_404()
        db.session.delete(log)
        db.session.commit()
        return jsonify({"ok": True})

    # ---------- Food search (local dataset) ----------
    @app.get("/api/foods/search")
    def food_search():
        results = search_foods(request.args.get("q", ""))
        return jsonify({"items": results})

    # ---------- Anonymous Q&A ----------
    @app.get("/api/questions")
    def list_questions():
        query = Question.query
        category = request.args.get("category")
        if category in VALID_CATEGORIES:
            query = query.filter_by(category=category)
        questions = query.order_by(Question.created_at.desc()).all()
        return jsonify({"items": [q.to_dict() for q in questions]})

    @app.post("/api/questions")
    @login_required
    def ask_question():
        data = request.get_json(force=True)
        title = (data.get("title") or "").strip()
        body = (data.get("body") or "").strip()
        category = data.get("category", "question")
        if category not in VALID_CATEGORIES:
            category = "question"
        if not title or not body:
            return jsonify({"error": "title and body required"}), 400
        q = Question(
            user_id=request.current_user.id,
            title=title,
            body=body,
            category=category,
        )
        db.session.add(q)
        db.session.commit()
        return jsonify(q.to_dict()), 201

    @app.post("/api/questions/<int:q_id>/answers")
    @doctor_required
    def answer_question(q_id):
        question = Question.query.get_or_404(q_id)
        data = request.get_json(force=True)
        body = (data.get("body") or "").strip()
        if not body:
            return jsonify({"error": "body required"}), 400
        answer = Answer(
            question_id=question.id,
            doctor_id=request.current_user.id,
            doctor_name=request.current_user.username,
            body=body,
        )
        db.session.add(answer)
        db.session.commit()
        return jsonify(answer.to_dict()), 201

    # ---------- Cycle predictions ----------
    @app.get("/api/cycle/predictions")
    @login_required
    def cycle_predictions():
        periods = (
            PeriodLog.query.filter_by(user_id=request.current_user.id)
            .order_by(PeriodLog.start_date.asc())
            .all()
        )
        if not periods:
            return jsonify({"has_data": False})

        starts = [p.start_date for p in periods]
        # Average cycle length from gaps between period starts (fallback 28).
        gaps = [
            (starts[i + 1] - starts[i]).days
            for i in range(len(starts) - 1)
            if 15 <= (starts[i + 1] - starts[i]).days <= 60
        ]
        cycle_len = round(sum(gaps) / len(gaps)) if gaps else 28
        last_start = starts[-1]
        next_start = last_start + timedelta(days=cycle_len)
        ovulation = next_start - timedelta(days=14)
        fertile_start = ovulation - timedelta(days=5)
        fertile_end = ovulation + timedelta(days=1)

        return jsonify(
            {
                "has_data": True,
                "cycle_length": cycle_len,
                "last_start": last_start.isoformat(),
                "next_period": next_start.isoformat(),
                "ovulation": ovulation.isoformat(),
                "fertile_start": fertile_start.isoformat(),
                "fertile_end": fertile_end.isoformat(),
                "days_until_next": (next_start - date.today()).days,
            }
        )

    # ---------- Mood & symptom trends ----------
    @app.get("/api/mood")
    @login_required
    def list_mood():
        logs = (
            MoodLog.query.filter_by(user_id=request.current_user.id)
            .order_by(MoodLog.log_date.desc())
            .limit(30)
            .all()
        )
        return jsonify({"items": [m.to_dict() for m in logs]})

    @app.post("/api/mood")
    @login_required
    def add_mood():
        data = request.get_json(force=True)
        day = _parse_date(data.get("date"), date.today())
        symptoms = data.get("symptoms") or []
        if isinstance(symptoms, list):
            symptoms = ",".join(s.strip() for s in symptoms if s.strip())
        log = MoodLog.query.filter_by(
            user_id=request.current_user.id, log_date=day
        ).first()
        if not log:
            log = MoodLog(user_id=request.current_user.id, log_date=day)
            db.session.add(log)
        log.mood = int(data.get("mood") or 3)
        log.symptoms = symptoms
        log.note = (data.get("note") or "").strip()
        db.session.commit()
        return jsonify(log.to_dict()), 201

    # ---------- Weight & BMI ----------
    @app.get("/api/weight")
    @login_required
    def list_weight():
        logs = (
            WeightLog.query.filter_by(user_id=request.current_user.id)
            .order_by(WeightLog.log_date.asc())
            .all()
        )
        user = request.current_user
        bmi = None
        category = None
        if logs and user.height_cm:
            h = user.height_cm / 100.0
            bmi = round(logs[-1].weight_kg / (h * h), 1)
            if bmi < 18.5:
                category = "Underweight"
            elif bmi < 25:
                category = "Healthy"
            elif bmi < 30:
                category = "Overweight"
            else:
                category = "Obese"
        return jsonify(
            {
                "items": [w.to_dict() for w in logs],
                "height_cm": user.height_cm,
                "bmi": bmi,
                "bmi_category": category,
            }
        )

    @app.post("/api/weight")
    @login_required
    def add_weight():
        data = request.get_json(force=True)
        weight = data.get("weight_kg")
        if not weight:
            return jsonify({"error": "weight_kg required"}), 400
        day = _parse_date(data.get("date"), date.today())
        log = WeightLog.query.filter_by(
            user_id=request.current_user.id, log_date=day
        ).first()
        if not log:
            log = WeightLog(user_id=request.current_user.id, log_date=day)
            db.session.add(log)
        log.weight_kg = float(weight)
        db.session.commit()
        return jsonify(log.to_dict()), 201

    @app.put("/api/profile")
    @login_required
    def update_profile():
        data = request.get_json(force=True)
        if "height_cm" in data:
            request.current_user.height_cm = (
                float(data["height_cm"]) if data["height_cm"] else None
            )
        db.session.commit()
        return jsonify(request.current_user.to_dict())

    # ---------- Reminders ----------
    @app.get("/api/reminders")
    @login_required
    def list_reminders():
        rs = (
            Reminder.query.filter_by(user_id=request.current_user.id)
            .order_by(Reminder.time.asc())
            .all()
        )
        return jsonify({"items": [r.to_dict() for r in rs]})

    @app.post("/api/reminders")
    @login_required
    def add_reminder():
        data = request.get_json(force=True)
        label = (data.get("label") or "").strip()
        time = (data.get("time") or "").strip()
        if not label or not re.match(r"^\d{2}:\d{2}$", time):
            return jsonify({"error": "label and time (HH:MM) required"}), 400
        r = Reminder(user_id=request.current_user.id, label=label, time=time)
        db.session.add(r)
        db.session.commit()
        return jsonify(r.to_dict()), 201

    @app.put("/api/reminders/<int:r_id>")
    @login_required
    def toggle_reminder(r_id):
        r = Reminder.query.filter_by(
            id=r_id, user_id=request.current_user.id
        ).first_or_404()
        data = request.get_json(force=True)
        if "enabled" in data:
            r.enabled = bool(data["enabled"])
        db.session.commit()
        return jsonify(r.to_dict())

    @app.delete("/api/reminders/<int:r_id>")
    @login_required
    def delete_reminder(r_id):
        r = Reminder.query.filter_by(
            id=r_id, user_id=request.current_user.id
        ).first_or_404()
        db.session.delete(r)
        db.session.commit()
        return jsonify({"ok": True})

    # ---------- Wellness tips ----------
    @app.get("/api/tips")
    def tips():
        # Deterministic "tip of the day" plus the full list.
        idx = date.today().toordinal() % len(WELLNESS_TIPS)
        return jsonify({"today": WELLNESS_TIPS[idx], "items": WELLNESS_TIPS})

    # ---------- Streaks & achievements ----------
    @app.get("/api/stats/streak")
    @login_required
    def streak():
        uid = request.current_user.id
        # Days that have any food or water log.
        food_days = {f.log_date for f in FoodLog.query.filter_by(user_id=uid).all()}
        water_days = {w.log_date for w in WaterLog.query.filter_by(user_id=uid).all()}
        active_days = food_days | water_days

        current = 0
        day = date.today()
        while day in active_days:
            current += 1
            day -= timedelta(days=1)

        total_logs = (
            FoodLog.query.filter_by(user_id=uid).count()
            + WaterLog.query.filter_by(user_id=uid).count()
        )
        mood_count = MoodLog.query.filter_by(user_id=uid).count()
        weight_count = WeightLog.query.filter_by(user_id=uid).count()

        achievements = [
            {"key": "first_log", "title": "First Step", "desc": "Logged your first entry", "earned": total_logs >= 1},
            {"key": "streak_3", "title": "On a Roll", "desc": "3-day logging streak", "earned": current >= 3},
            {"key": "streak_7", "title": "Week Warrior", "desc": "7-day logging streak", "earned": current >= 7},
            {"key": "mood_5", "title": "In Tune", "desc": "Logged mood 5 times", "earned": mood_count >= 5},
            {"key": "weight_5", "title": "Tracking Trends", "desc": "Logged weight 5 times", "earned": weight_count >= 5},
            {"key": "logs_50", "title": "Consistency Queen", "desc": "50 total entries", "earned": total_logs >= 50},
        ]

        return jsonify(
            {
                "current_streak": current,
                "active_days": len(active_days),
                "total_logs": total_logs,
                "achievements": achievements,
            }
        )

    # ---------- AI assistant ----------
    @app.get("/api/ai/status")
    def ai_status():
        return jsonify({"enabled": ai_enabled()})

    @app.post("/api/ai/chat")
    @rate_limit(20, 60)
    @login_required
    def ai_chat_route():
        data = request.get_json(force=True)
        messages = data.get("messages") or []
        if not isinstance(messages, list) or not messages:
            return jsonify({"error": "messages required"}), 400
        reply, enabled = ai_chat(messages)
        return jsonify({"reply": reply, "enabled": enabled})

    @app.get("/api/ai/insights")
    @rate_limit(10, 60)
    @login_required
    def ai_insights():
        uid = request.current_user.id
        today = date.today()
        food = FoodLog.query.filter_by(user_id=uid, log_date=today).all()
        water = WaterLog.query.filter_by(user_id=uid, log_date=today).all()
        moods = (
            MoodLog.query.filter_by(user_id=uid)
            .order_by(MoodLog.log_date.desc())
            .limit(14)
            .all()
        )
        weights = (
            WeightLog.query.filter_by(user_id=uid)
            .order_by(WeightLog.log_date.asc())
            .all()
        )
        cals = sum(f.calories for f in food)
        ml = sum(w.amount_ml for w in water)
        summary = {
            "calories_today": cals,
            "water_ml_today": ml,
            "recent_moods": [m.mood for m in moods],
            "common_symptoms": _top_symptoms(moods),
            "weight_trend": [w.weight_kg for w in weights][-6:],
        }

        prompt = (
            "Here is a user's recent wellness data. Give 3 short, encouraging, "
            "practical insights and one gentle suggestion. Data: "
            f"calories today={cals}, water today={ml}ml, "
            f"recent mood scores (1-5)={summary['recent_moods']}, "
            f"frequent symptoms={summary['common_symptoms']}, "
            f"recent weights(kg)={summary['weight_trend']}."
        )
        reply, enabled = ai_chat([{"role": "user", "content": prompt}])
        if not enabled:
            reply = _offline_insights(summary)
        return jsonify({"reply": reply, "enabled": enabled, "summary": summary})

    @app.post("/api/ai/suggest-answer")
    @rate_limit(20, 60)
    @doctor_required
    def ai_suggest_answer():
        data = request.get_json(force=True)
        q_title = (data.get("title") or "").strip()
        q_body = (data.get("body") or "").strip()
        if not q_title and not q_body:
            return jsonify({"error": "question required"}), 400
        prompt = (
            "A patient asked the following anonymously. Draft a compassionate, "
            "clear, medically-sound answer a doctor can review and edit before "
            "sending. Keep it concise.\n\n"
            f"Title: {q_title}\nDetails: {q_body}"
        )
        reply, enabled = ai_chat([{"role": "user", "content": prompt}])
        return jsonify({"reply": reply, "enabled": enabled})

    # ---------- Facts & Blogs ----------
    @app.get("/api/facts")
    def facts():
        return jsonify({"items": WOMEN_FACTS})

    @app.get("/api/blogs")
    def blogs():
        summary = [
            {k: v for k, v in b.items() if k != "body"} for b in BLOGS
        ]
        return jsonify({"items": summary})

    @app.get("/api/blogs/<int:blog_id>")
    def blog_detail(blog_id):
        blog = get_blog(blog_id)
        if not blog:
            return jsonify({"error": "not found"}), 404
        return jsonify(blog)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"})


app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
