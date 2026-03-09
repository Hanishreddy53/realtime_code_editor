import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom } from '../services/roomService';

export default function CreateRoom() {
  const [name, setName] = useState('');
  const [usePIN, setUsePIN] = useState(false);
  const [pin, setPin] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await createRoom(name, usePIN ? pin : null);
      navigate(`/room/${res.data.id}`);
    } catch {
      // handle error
    }
  };

  const isDisabled = !name || (usePIN && !pin);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create Room</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Room Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Enter room name"
            />
          </div>
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={usePIN}
                onChange={(e) => setUsePIN(e.target.checked)}
              />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 6 }}>
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z"/>
              </svg>
              <span style={{ marginLeft: 6 }}>Lock with PIN</span>
            </label>
          </div>
          {usePIN && (
            <div className="form-group">
              <label>PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                maxLength={20}
                placeholder="Enter PIN"
              />
              <small className="hint-text">Others will need this PIN to enter the room.</small>
            </div>
          )}
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isDisabled}>
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
