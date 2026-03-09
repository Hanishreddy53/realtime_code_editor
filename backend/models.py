import uuid
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)


class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    room_code = Column(String, unique=True, default=lambda: uuid.uuid4().hex[:8])
    name = Column(String, nullable=False)
    pin = Column(String, nullable=True)
    code_history = relationship("CodeHistory", back_populates="room")

    @property
    def locked(self):
        return self.pin is not None and self.pin != ""


class CodeHistory(Base):
    __tablename__ = "code_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    room_id = Column(Integer, ForeignKey("rooms.id"), nullable=False)
    code = Column(Text)
    edited_by = Column(String)
    updated_at = Column(DateTime, default=datetime.utcnow)
    room = relationship("Room", back_populates="code_history")


class CodeSession(Base):
    __tablename__ = "code_sessions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    session_name = Column(String)
