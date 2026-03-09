import { useEffect, useState, useRef, useCallback } from 'react';
import {
  connectWebSocket,
  sendCodeMessage,
  sendJoinMessage,
  sendLanguageMessage,
  disconnectWebSocket,
} from '../services/websocketService';
import { getToken } from '../utils/tokenStorage';

function decodeUsername(token) {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    return decoded.sub || 'anonymous';
  } catch {
    return 'anonymous';
  }
}

export default function useWebSocket(roomId, onCodeMessage, onPresenceMessage, onLanguageMessage) {
  const [connected, setConnected] = useState(false);
  const [users, setUsers] = useState([]);
  const usernameRef = useRef('');

  useEffect(() => {
    if (!roomId) return;
    const token = getToken();
    const username = decodeUsername(token);
    usernameRef.current = username;

    connectWebSocket(roomId, {
      onConnect: () => {
        setConnected(true);
        sendJoinMessage(roomId, username);
      },
      onCodeMessage: (data) => {
        if (onCodeMessage) onCodeMessage(data);
      },
      onPresenceMessage: (data) => {
        setUsers(data.users || []);
        if (onPresenceMessage) onPresenceMessage(data);
      },
      onLanguageMessage: (data) => {
        if (onLanguageMessage) onLanguageMessage(data);
      },
    });

    return () => {
      disconnectWebSocket();
      setConnected(false);
    };
  }, [roomId]);

  const sendCode = useCallback(
    (payload) => sendCodeMessage(roomId, payload),
    [roomId]
  );

  const sendLanguage = useCallback(
    (language, changedBy) => sendLanguageMessage(roomId, language, changedBy),
    [roomId]
  );

  return { sendCode, sendLanguage, connected, users, username: usernameRef.current };
}
