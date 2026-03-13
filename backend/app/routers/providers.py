from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import date
from typing import List, Optional

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.provider import ProviderProfile, BlockedDate
from app.schemas.provider import (
    ProviderOnboardRequest,
    ProviderListResponse,
    ProviderDetailResponse,
    SlotResponse,
    BlockDateRequest,
)
from app.services.slot_service import generate_slots

router = APIRouter(prefix="/providers", tags=["Providers"])


@router.post("/onboard", status_code=201)
def onboard_provider(
    payload: ProviderOnboardRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.is_provider:
        raise HTTPException(status_code=400, detail="Already a provider")

    profile = ProviderProfile(
        user_id=current_user.id,
        display_name=payload.display_name,
        occupation=payload.occupation,
        description=payload.description,
        timezone=payload.timezone,
        working_days=payload.working_days,
        start_time=payload.start_time,
        end_time=payload.end_time,
        slot_duration=payload.slot_duration,
        break_start=payload.break_start,
        break_end=payload.break_end,
    )
    db.add(profile)
    current_user.is_provider = True
    db.commit()
    return {"message": "Provider profile created successfully"}


@router.get("", response_model=List[ProviderListResponse])
def list_providers(
    search: Optional[str] = Query(None),
    occupation: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(ProviderProfile)
    if search:
        query = query.filter(ProviderProfile.display_name.ilike(f"%{search}%"))
    if occupation:
        query = query.filter(ProviderProfile.occupation.ilike(f"%{occupation}%"))
    return query.all()


@router.get("/{provider_id}", response_model=ProviderDetailResponse)
def get_provider(provider_id: int, db: Session = Depends(get_db)):
    provider = db.query(ProviderProfile).filter(ProviderProfile.id == provider_id).first()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")
    return provider


@router.get("/{provider_id}/available-slots", response_model=List[SlotResponse])
def available_slots(
    provider_id: int,
    date: date = Query(...),
    db: Session = Depends(get_db),
):
    provider = db.query(ProviderProfile).filter(ProviderProfile.id == provider_id).first()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")

    slots = generate_slots(provider, date, db)
    if not slots and date.isoweekday() not in provider.working_days:
        raise HTTPException(status_code=400, detail="Not a working day")

    return slots
