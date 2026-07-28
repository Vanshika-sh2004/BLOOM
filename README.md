# Bloom — Women's Health App

A full-stack women's health tracker with:

- **Food & calorie tracking** with a daily goal ring.
- **Water intake logging** with quick-add buttons and a daily goal.
- **Period logging** with symptoms/notes and a simple 28-day next-cycle estimate.
- **Anonymous Q&A** — users post questions anonymously, doctors answer them. A user's identity is never exposed.

## Tech Stack

- **Frontend:** React + Vite + TailwindCSS + React Router + lucide-react icons.
- **Backend:** Python Flask + SQLAlchemy (SQLite) + JWT auth.

## Project Structure

```
women-health-app/
  backend/    Flask API (app.py, models.py, auth.py)
  frontend/   React + Vite client
```

## Running the backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows (PowerShell: venv\Scripts\Activate.ps1)
pip install -r requirements.txt
python app.py
```

The API runs on `http://localhost:5000`. A SQLite file `women_health.db` is created automatically.

## Running the frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` and proxies `/api` calls to the Flask backend.

## Usage

1. Register an account. Choose **user** (track health) or **doctor** (answer questions).
2. As a **user**: log food, water, and periods on the dashboard; ask anonymous questions on the Q&A page.
3. As a **doctor**: open the Q&A page and answer anonymous questions.

## Auth notes

- Passwords are hashed with Werkzeug.
- Auth uses JWT bearer tokens stored in `localStorage`.
- Set `SECRET_KEY` as an env var in production (defaults to a dev value).
