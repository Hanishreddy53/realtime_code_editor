import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { joinRoom, verifyRoomPin } from '../services/roomService';
import Navbar from '../components/Navbar';
import Editor from '../components/Editor';

export default function CodeRoom() {
  const { roomId } = useParams();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [pinVerified, setPinVerified] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [showUsers, setShowUsers] = useState(false);

  useEffect(() => {
    joinRoom(roomId)
      .then((res) => {
        setRoom(res.data);
        setLocked(res.data.locked);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [roomId]);

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setPinError('');
    try {
      await verifyRoomPin(roomId, pin);
      setPinVerified(true);
    } catch {
      setPinError('Invalid PIN');
    }
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2>Room not found</h2>
        </div>
      </div>
    );
  }

  if (locked && !pinVerified) {
    return (
      <div className="auth-page">
        <div className="auth-card pin-gate">
          <div className="pin-lock-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#d29922">
              <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z"/>
            </svg>
          </div>
          <h2>Room Locked</h2>
          <p className="room-name-label">{room.name}</p>
          {pinError && <div className="error-msg">{pinError}</div>}
          <form onSubmit={handlePinSubmit}>
            <div className="form-group">
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter PIN"
                required
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => window.history.back()}>
                Go Back
              </button>
              <button type="submit" className="btn btn-primary">
                Unlock
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="code-room">
      <Navbar room={room} showUsers={showUsers} setShowUsers={setShowUsers} />
      <Editor room={room} showUsers={showUsers} />
    </div>
  );
}
