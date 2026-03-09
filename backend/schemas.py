from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class UserRegister(BaseModel):
    username: str
    email: str
    password: str


class UserLogin(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    token: str


class RoomResponse(BaseModel):
    id: int
    room_code: str
    name: str
    locked: bool

    class Config:
        from_attributes = True


class PinVerify(BaseModel):
    pin: str


class PinVerifyResponse(BaseModel):
    valid: bool
    message: Optional[str] = None


class CodeSaveRequest(BaseModel):
    roomId: int
    code: str
    editedBy: str


class CodeHistoryResponse(BaseModel):
    id: int
    room_id: int
    code: Optional[str]
    edited_by: Optional[str]
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True
