from pydantic import BaseModel
from typing import List, Optional
from datetime import date


class ProviderOnboardRequest(BaseModel):
    display_name: str
    occupation: str
    description: Optional[str] = None
    timezone: str = "UTC"
    working_days: List[int]
    start_time: str
    end_time: str
    slot_duration: int = 30
    break_start: Optional[str] = None
    break_end: Optional[str] = None


class ProviderListResponse(BaseModel):
    id: int
    display_name: str
    occupation: str
    timezone: str

    class Config:
        from_attributes = True


class ProviderDetailResponse(BaseModel):
    id: int
    display_name: str
    occupation: str
    description: Optional[str]
    timezone: str
    slot_duration: int

    class Config:
        from_attributes = True


class SlotResponse(BaseModel):
    start_time: str
    end_time: str


class BlockDateRequest(BaseModel):
    blocked_date: date
