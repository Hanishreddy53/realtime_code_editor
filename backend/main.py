from fastapi import FastAPI, WebSocket, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import engine, Base, get_db
from routers import auth_router, room_router, code_router
from websocket_manager import handle_websocket

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CodeCollab API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(room_router.router)
app.include_router(code_router.router)


@app.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str, db: Session = Depends(get_db)):
    await handle_websocket(websocket, room_id, db)


@app.get("/")
def root():
    return {"message": "CodeCollab API is running"}
