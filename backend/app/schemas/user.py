from pydantic import BaseModel, EmailStr


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    is_provider: bool

    class Config:
        from_attributes = True
