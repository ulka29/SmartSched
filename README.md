

# SmartSched

Full Stack Appointment Scheduling System

## Tech Stack

- Frontend: React (Vite)
- Backend: FastAPI
- Database: PostgreSQL

---

# Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

---

# Database Setup

Create database:

CREATE DATABASE smartsched;

---

# Backend Setup

cd backend

# Create virtual environment
python -m venv venv

# Activate
Windows:
venv\Scripts\activate

Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
Copy `.env.example` to `.env`

Windows:
copy .env.example .env

Mac/Linux:
cp .env.example .env

# Update DATABASE_URL inside .env

# Run backend
uvicorn main:app --reload

Backend:
http://localhost:8000
Docs:
http://localhost:8000/docs

---

# Frontend Setup

cd frontend

npm install
npm run dev

Frontend:
http://localhost:5173