from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import CodeHistory
from schemas import CodeSaveRequest, CodeHistoryResponse

router = APIRouter(prefix="/api/code", tags=["code"])


@router.post("/save", response_model=CodeHistoryResponse)
def save_code(data: CodeSaveRequest, db: Session = Depends(get_db)):
    entry = CodeHistory(
        room_id=data.roomId,
        code=data.code,
        edited_by=data.editedBy,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
