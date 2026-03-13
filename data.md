# ⚡ SmartSched – Full-Stack Scheduling Platform

A complete end-to-end scheduling application built with **FastAPI** + **React (Vite)** + **PostgreSQL**.

---

## 🏗️ Architecture

```
smartsched/
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py     # Pydantic settings
│   │   │   ├── database.py   # SQLAlchemy engine & session
│   │   │   └── security.py   # JWT + password hashing
│   │   ├── models/
│   │   │   ├── user.py       # User model
│   │   │   ├── provider.py   # ProviderProfile + BlockedDate
│   │   │   └── booking.py    # Booking model
│   │   ├── schemas/
│   │   │   ├── auth.py
│   │   │   ├── user.py
│   │   │   ├── provider.py
│   │   │   └── booking.py
│   │   ├── routers/
│   │   │   ├── auth.py       # /api/v1/auth
│   │   │   ├── users.py      # /api/v1/users
│   │   │   ├── providers.py  # /api/v1/providers
│   │   │   ├── bookings.py   # /api/v1/bookings
│   │   │   └── blocked_dates.py
│   │   └── services/
│   │       └── slot_service.py  # Slot generation logic
│   ├── main.py               # FastAPI app entry
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/index.js      # Axios API client
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   └── pages/
│   │       ├── HomePage.jsx
│   │       ├── LoginPage.jsx
│   │       ├── RegisterPage.jsx
│   │       ├── DashboardPage.jsx
│   │       ├── BecomeProviderPage.jsx
│   │       ├── ProvidersPage.jsx
│   │       ├── ProviderProfilePage.jsx
│   │       ├── BookAppointmentPage.jsx
│   │       ├── AppointmentsPage.jsx
│   │       ├── BookingDetailPage.jsx
│   │       └── BlockDayPage.jsx
│   ├── vite.config.js
│   └── Dockerfile
│
└── docker-compose.yml
```

---

## 🚀 Quick Start

### Option A: Docker Compose (Recommended)

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

### Option B: Manual Setup

#### 1. Database
```bash
# Create PostgreSQL DB
createdb smartsched
```

#### 2. Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # Edit DATABASE_URL and SECRET_KEY
uvicorn main:app --reload
```

#### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 API Reference

Base URL: `/api/v1`

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Register user |
| POST | `/auth/login` | No | Login user |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/users/me` | ✅ | Get current user |

### Providers
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/providers/onboard` | ✅ | Become a provider |
| GET | `/providers` | No | List/search providers |
| GET | `/providers/{id}` | No | Provider profile |
| GET | `/providers/{id}/available-slots?date=YYYY-MM-DD` | No | Get slots |

### Bookings
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/bookings` | ✅ | Create booking |
| GET | `/bookings/my` | ✅ | My bookings (client + provider) |
| GET | `/bookings/{id}` | ✅ | Booking detail |
| PATCH | `/bookings/{id}/confirm` | ✅ | Confirm booking |
| PATCH | `/bookings/{id}/cancel` | ✅ | Cancel booking |

### Blocked Dates
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/blocked-dates` | ✅ | Block a date |
| GET | `/blocked-dates` | ✅ | Get blocked dates |
| DELETE | `/blocked-dates/{id}` | ✅ | Unblock a date |

---

## 🗄️ Database Schema

```
users
  id, name, email, password_hash, is_provider, created_at

provider_profiles
  id, user_id, display_name, occupation, description,
  timezone, working_days[], start_time, end_time,
  slot_duration, break_start, break_end

blocked_dates
  id, provider_id, blocked_date

bookings
  id, provider_id, client_id, start_time (UTC),
  end_time (UTC), status, created_at
```

---

## ✅ Business Rules

- All datetimes stored in **UTC**
- Slots generated **on-the-fly** (no pre-stored slots)
- Conflict detection: `new_start < existing_end AND new_end > existing_start`
- Break time is excluded from slot generation
- Blocked dates disable all slot generation for that day
- Working days use ISO weekday numbers (1=Monday, 7=Sunday)

---

## 🧑‍💻 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, React Router v6 |
| Styling | CSS Variables, custom design system |
| API Client | Axios with JWT interceptors |
| Backend | FastAPI, SQLAlchemy ORM |
| Auth | JWT (python-jose) + bcrypt |
| Database | PostgreSQL 15 |
| Validation | Pydantic v2 |

