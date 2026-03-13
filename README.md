# 🚀 SmartSched

### Full Stack Appointment Scheduling System

SmartSched is a modern, full-stack appointment scheduling platform built with a powerful and scalable tech stack. It enables efficient appointment management with a clean UI and a robust backend API.

---

## 🧰 Tech Stack

| Layer       | Technology                 |
| ----------- | -------------------------- |
| 🎨 Frontend | React (Vite)               |
| ⚙ Backend   | FastAPI                    |
| 🗄 Database | PostgreSQL                 |
| 🔐 API Docs | Swagger (FastAPI Built-in) |

---

## 📦 Prerequisites

Make sure you have the following installed:

* Python 3.10+
* Node.js 18+
* PostgreSQL 14+
* Git

---

# 🗄 Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE smartsched;
```

---

# ⚙️ Backend Setup (FastAPI)

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/smartsched.git
cd smartsched
```

---

### 2️⃣ Create Virtual Environment

```bash
python -m venv venv
```

Activate it:

**Windows**

```bash
venv\Scripts\activate
```

**Mac/Linux**

```bash
source venv/bin/activate
```

---

### 3️⃣ Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

---

### 4️⃣ Configure Environment Variables

Copy the example file:

**Windows**

```bash
copy .env.example .env
```

**Mac/Linux**

```bash
cp .env.example .env
```

Update the `DATABASE_URL` inside `.env`:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/smartsched
```

---

### 5️⃣ Run Backend Server

```bash
uvicorn main:app --reload
```

Backend running at:

```
http://localhost:8000
```

Interactive API Docs:

```
http://localhost:8000/docs
```

---

# 🎨 Frontend Setup (React + Vite)

Open a new terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Frontend running at:

```
http://localhost:5173
```

---

# 🔥 Features

* User appointment booking
* Time slot management
* RESTful API
* PostgreSQL integration
* FastAPI automatic documentation
* Modern React UI
* Scalable architecture

---

# 🛠 Development Notes

* Backend uses auto-reload (`--reload`) for development.
* Make sure PostgreSQL service is running before starting backend.
* Use `.env` for all sensitive credentials.
* Recommended: Use `psycopg2-binary` or `asyncpg` for PostgreSQL connection.

---

# 🚀 Future Improvements

* Authentication (JWT)
* Role-based access control
* Email notifications
* Calendar integration
* Deployment with Docker
* CI/CD pipeline

---

# 🧑‍💻 Author

Patel Ulka

---

