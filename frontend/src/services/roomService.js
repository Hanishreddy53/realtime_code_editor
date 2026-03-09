import api from './api';

export const createRoom = (name, pin) =>
  api.post(`/rooms/create?name=${encodeURIComponent(name)}${pin ? `&pin=${encodeURIComponent(pin)}` : ''}`);

export const joinRoom = (roomId) => api.get(`/rooms/${roomId}`);

export const verifyRoomPin = (roomId, pin) =>
  api.post(`/rooms/${roomId}/verify-pin`, { pin });

export const getAllRooms = () => api.get('/rooms');
