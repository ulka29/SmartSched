from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import engine, Base
from app.models import User, ProviderProfile, BlockedDate, Booking  # ensure models registered
from app.routers import auth, users, providers, bookings, blocked_dates

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SmartSched API",
    version="1.0.0",
    description="Single-role scheduling platform",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(providers.router, prefix="/api/v1")
app.include_router(bookings.router, prefix="/api/v1")
app.include_router(blocked_dates.router, prefix="/api/v1")


@app.get("/")
def root():
    return {"message": "SmartSched API is running", "docs": "/docs"}
