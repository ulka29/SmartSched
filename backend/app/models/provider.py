from sqlalchemy import Column, Integer, String, ForeignKey, ARRAY, Date
from sqlalchemy.orm import relationship

from app.core.database import Base


class ProviderProfile(Base):
    __tablename__ = "provider_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    display_name = Column(String, nullable=False)
    occupation = Column(String, nullable=False)
    description = Column(String, nullable=True)
    timezone = Column(String, default="UTC")
    working_days = Column(ARRAY(Integer), nullable=False)
    start_time = Column(String, nullable=False)   # "09:00"
    end_time = Column(String, nullable=False)     # "17:00"
    slot_duration = Column(Integer, default=30)   # minutes
    break_start = Column(String, nullable=True)
    break_end = Column(String, nullable=True)

    user = relationship("User", back_populates="provider_profile")
    blocked_dates = relationship("BlockedDate", back_populates="provider")
    bookings = relationship("Booking", foreign_keys="Booking.provider_id", back_populates="provider_profile")


class BlockedDate(Base):
    __tablename__ = "blocked_dates"

    id = Column(Integer, primary_key=True, index=True)
    provider_id = Column(Integer, ForeignKey("provider_profiles.id"), nullable=False)
    blocked_date = Column(Date, nullable=False)

    provider = relationship("ProviderProfile", back_populates="blocked_dates")
