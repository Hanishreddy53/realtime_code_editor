import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllRooms } from '../services/roomService';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [rooms, setRooms] = useState([]);
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    getAllRooms()
      .then((res) => setRooms(res.data))
      .catch(() => {});
  }, []);

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Your Rooms</h1>
        <div className="dashboard-actions">
          <button className="btn btn-primary" onClick={() => navigate('/create')}>
            + New Room
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/join')}>
            Join Room
          </button>
          <button className="btn btn-danger" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>
      {rooms.length === 0 ? (
        <div className="empty-state">
          <p>No rooms yet. Create or join a room to get started!</p>
        </div>
      ) : (
        <div className="rooms-grid">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="room-card"
              onClick={() => navigate(`/room/${room.id}`)}
            >
              <div className="room-card-header">
                <h3>{room.name}</h3>
                <span className="room-lock-icon">
                  {room.locked ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="#d29922">
                      <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z"/>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="#3fb950">
                      <path d="M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6h1.9c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm0 12H6V10h12v10z"/>
                    </svg>
                  )}
                </span>
              </div>
              <span className="room-code">#{room.room_code}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
