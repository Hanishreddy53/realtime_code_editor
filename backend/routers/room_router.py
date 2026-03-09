from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models import Room
from schemas import RoomResponse, PinVerify, PinVerifyResponse

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


def room_to_response(room: Room) -> dict:
    return {
        "id": room.id,
        "room_code": room.room_code,
        "name": room.name,
        "locked": room.locked,
    }


@router.post("/create", response_model=RoomResponse)
def create_room(
    name: str = Query(...),
    pin: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    room = Room(name=name, pin=pin if pin else None)
    db.add(room)
    db.commit()
    db.refresh(room)
    return room_to_response(room)


@router.get("/{room_id}", response_model=RoomResponse)
def get_room(room_id: int, db: Session = Depends(get_db)):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room_to_response(room)


@router.get("/", response_model=List[RoomResponse])
def get_all_rooms(db: Session = Depends(get_db)):
    rooms = db.query(Room).all()
    return [room_to_response(r) for r in rooms]


@router.post("/{room_id}/verify-pin", response_model=PinVerifyResponse)
def verify_pin(room_id: int, data: PinVerify, db: Session = Depends(get_db)):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if room.pin == data.pin:
        return {"valid": True}
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail={"valid": False, "message": "Invalid PIN"},
    )
