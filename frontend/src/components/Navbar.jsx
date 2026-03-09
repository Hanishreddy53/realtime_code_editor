import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ room, showUsers, setShowUsers }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [showLink, setShowLink] = useState(false);
  const [copied, setCopied] = useState(false);
  const popoverRef = useRef(null);

  const shareUrl = `${window.location.origin}/room/${room.id}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setShowLink(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <span className="navbar-logo">&lt;/&gt;</span>
        <span className="navbar-title">CodeCollab</span>
      </div>
      <div className="navbar-center">
        <span className="navbar-room-name">{room.name}</span>
        <span className="navbar-room-code">#{room.room_code}</span>
      </div>
      <div className="navbar-right">
        <div className="link-popover-wrapper" ref={popoverRef}>
          <button className="btn btn-sm" onClick={() => setShowLink(!showLink)}>
            Room Link
          </button>
          {showLink && (
            <div className="link-popover">
              <input type="text" value={shareUrl} readOnly />
              <button className="btn btn-sm btn-primary" onClick={handleCopy}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          )}
        </div>
        <button className="btn btn-sm" onClick={() => setShowUsers(!showUsers)}>
          Users
        </button>
        <button className="btn btn-sm" onClick={() => navigate('/dashboard')}>
          Dashboard
        </button>
        <button className="btn btn-sm btn-danger" onClick={handleSignOut}>
          Sign Out
        </button>
      </div>
    </nav>
  );
}
