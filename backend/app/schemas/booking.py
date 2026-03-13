from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class BookingCreateRequest(BaseModel):
    provider_id: int
    start_time: datetime


class BookingResponse(BaseModel):
    id: int
    status: str
    start_time: datetime
    end_time: datetime

    class Config:
        from_attributes = True


class ClientBookingItem(BaseModel):
    id: int
    provider_name: str
    start_time: datetime
    status: str

    class Config:
        from_attributes = True


class ProviderBookingItem(BaseModel):
    id: int
    client_name: str
    start_time: datetime
    status: str

    class Config:
        from_attributes = True


class MyBookingsResponse(BaseModel):
    as_client: List[ClientBookingItem]
    as_provider: List[ProviderBookingItem]


class ClientInfo(BaseModel):
    id: int
    name: str
    email: str

    class Config:
        from_attributes = True


class BookingDetailResponse(BaseModel):
    id: int
    start_time: datetime
    end_time: datetime
    status: str
    client: ClientInfo

    class Config:
        from_attributes = True
