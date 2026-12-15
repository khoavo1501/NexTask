import { io, type Socket } from 'socket.io-client';
import { API_BASE_URL } from './api-origin';

export function createBoardSocket(): Socket {
  return io(new URL(API_BASE_URL).origin, {
    withCredentials: true,
    transports: ['websocket', 'polling'],
  });
}
