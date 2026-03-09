import json
from fastapi import WebSocket
from typing import Dict, Set, Tuple
from datetime import datetime
from sqlalchemy.orm import Session
from models import CodeHistory


class ConnectionManager:
    def __init__(self):
        self.room_connections: Dict[str, Set[Tuple[WebSocket, str]]] = {}

    async def connect(self, room_id: str, websocket: WebSocket, username: str):
        await websocket.accept()
        if room_id not in self.room_connections:
            self.room_connections[room_id] = set()
        self.room_connections[room_id].add((websocket, username))

    def disconnect(self, websocket: WebSocket):
        for room_id, connections in list(self.room_connections.items()):
            for conn in list(connections):
                if conn[0] == websocket:
                    connections.discard(conn)
                    if not connections:
                        del self.room_connections[room_id]
                    return room_id, conn[1]
        return None, None

    async def broadcast(self, room_id: str, message: dict, exclude: WebSocket = None):
        if room_id not in self.room_connections:
            return
        data = json.dumps(message)
        for ws, _ in list(self.room_connections[room_id]):
            if ws != exclude:
                try:
                    await ws.send_text(data)
                except Exception:
                    pass

    def get_users(self, room_id: str) -> list:
        if room_id not in self.room_connections:
            return []
        return list({username for _, username in self.room_connections[room_id]})


manager = ConnectionManager()


async def handle_websocket(websocket: WebSocket, room_id: str, db: Session):
    username = None
    try:
        await websocket.accept()
        if room_id not in manager.room_connections:
            manager.room_connections[room_id] = set()

        while True:
            text = await websocket.receive_text()
            data = json.loads(text)
            msg_type = data.get("type")

            if msg_type == "join":
                username = data.get("username", "anonymous")
                manager.room_connections[room_id].add((websocket, username))
                users = manager.get_users(room_id)
                presence = {"type": "presence", "username": username, "users": users}
                # Broadcast to ALL clients including the joiner
                msg = json.dumps(presence)
                for ws, _ in list(manager.room_connections[room_id]):
                    try:
                        await ws.send_text(msg)
                    except Exception:
                        pass

            elif msg_type == "code.update":
                # Persist to DB
                entry = CodeHistory(
                    room_id=int(data.get("roomId", 0)),
                    code=data.get("code", ""),
                    edited_by=data.get("editedBy", ""),
                    updated_at=datetime.utcnow(),
                )
                db.add(entry)
                db.commit()
                # Broadcast to others
                await _broadcast_exclude(room_id, data, websocket)

            elif msg_type == "language.update":
                await _broadcast_exclude(room_id, data, websocket)

    except Exception:
        pass
    finally:
        # Remove this connection
        if room_id in manager.room_connections:
            manager.room_connections[room_id] = {
                (ws, u) for ws, u in manager.room_connections[room_id] if ws != websocket
            }
            if not manager.room_connections[room_id]:
                del manager.room_connections[room_id]
            else:
                users = manager.get_users(room_id)
                presence = {"type": "presence", "username": username or "", "users": users}
                msg = json.dumps(presence)
                for ws, _ in list(manager.room_connections.get(room_id, set())):
                    try:
                        await ws.send_text(msg)
                    except Exception:
                        pass


async def _broadcast_exclude(room_id: str, message: dict, exclude: WebSocket):
    if room_id not in manager.room_connections:
        return
    data = json.dumps(message)
    for ws, _ in list(manager.room_connections[room_id]):
        if ws != exclude:
            try:
                await ws.send_text(data)
            except Exception:
                pass
