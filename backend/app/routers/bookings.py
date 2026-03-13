from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import timedelta, timezone

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.provider import ProviderProfile
from app.models.booking import Booking, BookingStatus
from app.schemas.booking import (
    BookingCreateRequest,
    BookingResponse,
    MyBookingsResponse,
    BookingDetailResponse,
    ClientBookingItem,
    ProviderBookingItem,
    ClientInfo,
)

router = APIRouter(prefix="/bookings", tags=["Bookings"])


@router.post("", response_model=BookingResponse, status_code=201)
def create_booking(
    payload: BookingCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    provider = db.query(ProviderProfile).filter(ProviderProfile.id == payload.provider_id).first()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")

    start = payload.start_time
    if start.tzinfo is None:
        start = start.replace(tzinfo=timezone.utc)
    end = start + timedelta(minutes=provider.slot_duration)

    # Conflict check
    conflict = db.query(Booking).filter(
        Booking.provider_id == payload.provider_id,
        Booking.status != BookingStatus.CANCELLED,
        Booking.start_time < end,
        Booking.end_time > start,
    ).first()

    if conflict:
        raise HTTPException(status_code=409, detail="Time slot already booked")

    booking = Booking(
        provider_id=payload.provider_id,
        client_id=current_user.id,
        start_time=start,
        end_time=end,
        status=BookingStatus.BOOKED,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


@router.get("/my", response_model=MyBookingsResponse)
def my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # As client
    client_bookings = db.query(Booking).filter(Booking.client_id == current_user.id).all()
    as_client = []
    for b in client_bookings:
        provider_name = b.provider_profile.display_name if b.provider_profile else "Unknown"
        as_client.append(ClientBookingItem(
            id=b.id,
            provider_name=provider_name,
            start_time=b.start_time,
            status=b.status,
        ))

    # As provider
    as_provider = []
    if current_user.is_provider and current_user.provider_profile:
        provider_bookings = db.query(Booking).filter(
            Booking.provider_id == current_user.provider_profile.id
        ).all()
        for b in provider_bookings:
            as_provider.append(ProviderBookingItem(
                id=b.id,
                client_name=b.client.name if b.client else "Unknown",
                start_time=b.start_time,
                status=b.status,
            ))

    return MyBookingsResponse(as_client=as_client, as_provider=as_provider)


@router.get("/{booking_id}", response_model=BookingDetailResponse)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    # Only provider or client can view
    is_client = booking.client_id == current_user.id
    is_provider = (
        current_user.is_provider
        and current_user.provider_profile
        and booking.provider_id == current_user.provider_profile.id
    )
    if not is_client and not is_provider:
        raise HTTPException(status_code=403, detail="Forbidden")

    client_info = ClientInfo(
        id=booking.client.id,
        name=booking.client.name,
        email=booking.client.email,
    )
    return BookingDetailResponse(
        id=booking.id,
        start_time=booking.start_time,
        end_time=booking.end_time,
        status=booking.status,
        client=client_info,
    )


@router.patch("/{booking_id}/confirm")
def confirm_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if not current_user.is_provider or not current_user.provider_profile:
        raise HTTPException(status_code=403, detail="Only providers can confirm bookings")

    if booking.provider_id != current_user.provider_profile.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    booking.status = BookingStatus.CONFIRMED
    db.commit()
    return {"status": "CONFIRMED"}


@router.patch("/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    is_client = booking.client_id == current_user.id
    is_provider = (
        current_user.is_provider
        and current_user.provider_profile
        and booking.provider_id == current_user.provider_profile.id
    )
    if not is_client and not is_provider:
        raise HTTPException(status_code=403, detail="Forbidden")

    booking.status = BookingStatus.CANCELLED
    db.commit()
    return {"status": "CANCELLED"}
