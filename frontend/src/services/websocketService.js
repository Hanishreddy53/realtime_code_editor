import { WS_URL } from '../utils/constants';
import { getToken } from '../utils/tokenStorage';

let socket = null;

export const connectWebSocket = (roomId, { onCodeMessage, onPresenceMessage, onLanguageMessage, onConnect }) => {
  const token = getToken();
  socket = new WebSocket(`${WS_URL}/${roomId}?token=${token}`);

  socket.onopen = () => {
    if (onConnect) onConnect();
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      switch (data.type) {
        case 'code.update':
          if (onCodeMessage) onCodeMessage(data);
          break;
        case 'presence':
          if (onPresenceMessage) onPresenceMessage(data);
          break;
        case 'language.update':
          if (onLanguageMessage) onLanguageMessage(data);
          break;
        default:
          break;
      }
    } catch {
      // ignore parse errors
    }
  };

  socket.onerror = () => {};
  socket.onclose = () => {};
};

export const sendCodeMessage = (roomId, payload) => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'code.update', ...payload }));
  }
};

export const sendJoinMessage = (roomId, username) => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'join', username }));
  }
};

export const sendLanguageMessage = (roomId, language, changedBy) => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'language.update', language, changedBy }));
  }
};

export const disconnectWebSocket = () => {
  if (socket) {
    socket.close();
    socket = null;
  }
};
