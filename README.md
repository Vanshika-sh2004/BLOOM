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
venv\Scripts\activate        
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

