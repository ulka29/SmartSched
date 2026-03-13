from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.provider import BlockedDate
from app.schemas.provider import BlockDateRequest

router = APIRouter(prefix="/blocked-dates", tags=["Blocked Dates"])


@router.post("", status_code=201)
def block_date(
    payload: BlockDateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not current_user.is_provider or not current_user.provider_profile:
        raise HTTPException(status_code=403, detail="Only providers can block dates")

    existing = db.query(BlockedDate).filter(
        BlockedDate.provider_id == current_user.provider_profile.id,
        BlockedDate.blocked_date == payload.blocked_date,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Date already blocked")

    blocked = BlockedDate(
        provider_id=current_user.provider_profile.id,
        blocked_date=payload.blocked_date,
    )
    db.add(blocked)
    db.commit()
    return {"message": "Date blocked successfully", "blocked_date": str(payload.blocked_date)}


@router.get("")
def get_blocked_dates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not current_user.is_provider or not current_user.provider_profile:
        raise HTTPException(status_code=403, detail="Only providers can view blocked dates")

    blocked = db.query(BlockedDate).filter(
        BlockedDate.provider_id == current_user.provider_profile.id
    ).all()
    return [{"id": b.id, "blocked_date": str(b.blocked_date)} for b in blocked]


@router.delete("/{blocked_date_id}")
def unblock_date(
    blocked_date_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    blocked = db.query(BlockedDate).filter(BlockedDate.id == blocked_date_id).first()
    if not blocked:
        raise HTTPException(status_code=404, detail="Not found")
    if blocked.provider_id != current_user.provider_profile.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    db.delete(blocked)
    db.commit()
    return {"message": "Date unblocked"}
