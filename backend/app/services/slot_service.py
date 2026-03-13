from datetime import datetime, timedelta, timezone, date
from typing import List
from zoneinfo import ZoneInfo

from app.models.provider import ProviderProfile, BlockedDate
from app.models.booking import Booking
from sqlalchemy.orm import Session


def generate_slots(provider: ProviderProfile, target_date: date, db: Session) -> List[dict]:
    """Generate available slots for a provider on a given date."""

    tz = ZoneInfo(provider.timezone)

    # Check if it's a working day (1=Mon...7=Sun)
    weekday = target_date.isoweekday()
    if weekday not in provider.working_days:
        return []

    # Check if blocked
    blocked = db.query(BlockedDate).filter(
        BlockedDate.provider_id == provider.id,
        BlockedDate.blocked_date == target_date,
    ).first()
    if blocked:
        return []

    # Parse times
    start_h, start_m = map(int, provider.start_time.split(":"))
    end_h, end_m = map(int, provider.end_time.split(":"))

    break_start = break_end = None
    if provider.break_start and provider.break_end:
        bsh, bsm = map(int, provider.break_start.split(":"))
        beh, bem = map(int, provider.break_end.split(":"))
        break_start = datetime(target_date.year, target_date.month, target_date.day, bsh, bsm, tzinfo=tz)
        break_end = datetime(target_date.year, target_date.month, target_date.day, beh, bem, tzinfo=tz)

    work_start = datetime(target_date.year, target_date.month, target_date.day, start_h, start_m, tzinfo=tz)
    work_end = datetime(target_date.year, target_date.month, target_date.day, end_h, end_m, tzinfo=tz)
    slot_delta = timedelta(minutes=provider.slot_duration)

    # Fetch existing bookings for that day
    day_start_utc = work_start.astimezone(timezone.utc)
    day_end_utc = work_end.astimezone(timezone.utc)

    existing_bookings = db.query(Booking).filter(
        Booking.provider_id == provider.id,
        Booking.start_time >= day_start_utc,
        Booking.start_time < day_end_utc,
        Booking.status != "CANCELLED",
    ).all()

    booked_ranges = [(b.start_time, b.end_time) for b in existing_bookings]

    slots = []
    current = work_start
    while current + slot_delta <= work_end:
        slot_end = current + slot_delta

        # Skip break
        if break_start and break_end:
            if current < break_end and slot_end > break_start:
                current = break_end
                continue

        # Check conflict with existing bookings
        slot_start_utc = current.astimezone(timezone.utc)
        slot_end_utc = slot_end.astimezone(timezone.utc)

        conflict = any(
            slot_start_utc < b_end and slot_end_utc > b_start
            for b_start, b_end in booked_ranges
        )

        if not conflict:
            slots.append({
                "start_time": slot_start_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
                "end_time": slot_end_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
            })

        current += slot_delta

    return slots
