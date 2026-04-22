import { io, Socket } from 'socket.io-client';
import { useGameStore } from '../store/gameStore';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';

let socketInstance: Socket | null = null;

export const initSocket = () => {
  if (socketInstance) return socketInstance;
  socketInstance = io(SERVER_URL, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });
  const store = useGameStore.getState();
  socketInstance.on('connect', () => {
    console.log('[Socket] Connected:', socketInstance?.id);
    store.setConnected(true);
  });
  socketInstance.on('connect_error', (err) => {
    console.error('[Socket] Connection error:', err.message);
    store.setConnected(false);
  });
  socketInstance.on('disconnect', () => {
    console.log('[Socket] Disconnected');
    store.setConnected(false);
  });
  socketInstance.on('roomCreated', ({ roomId, pin, playerId }) => {
    console.log('[Socket] Room created:', roomId, 'PIN:', pin);
    store.setPlayerId(playerId);
  });
  socketInstance.on('roomJoined', ({ room, playerId }) => {
    console.log('[Socket] Room joined:', room.id);
    store.setRoom(room);
    store.setPlayerId(playerId);
  });
  socketInstance.on('gameStateUpdate', (room) => store.setRoom(room));
  socketInstance.on('error', (message) => {
    console.error('[Socket] Error:', message);
    store.setError(message);
  });
  return socketInstance;
};

export const socketService = {
  emit: (event: string, ...args: unknown[]) => {
    const socket = socketInstance;
    if (!socket) throw new Error('Socket not initialized');
    socket.emit(event, ...args);
  },
  getSocket: () => socketInstance,
};

export const createRoom = (): Promise<{ roomId: string; pin: string; playerId: string }> => {
  const socket = socketInstance;
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not initialized'));
      return;
    }
    if (!socket.connected) {
      reject(new Error('Server not connected. Please refresh page.'));
      return;
    }
    
    // Add timeout to prevent hanging
    const timeout = setTimeout(() => {
      reject(new Error('Connection timeout'));
    }, 10000);
    
    socket.emit('createRoom', (response: unknown) => {
      clearTimeout(timeout);
      if (response && typeof response === 'object' && 'roomId' in response && 'pin' in response) {
        resolve(response as { roomId: string; pin: string; playerId: string });
      } else {
        reject(new Error('Failed to create room'));
      }
    });
  });
};

export const joinRoom = (pin: string): Promise<boolean> => {
  const socket = socketInstance;
  return new Promise((resolve) => {
    if (!socket) return resolve(false);
    socket.emit('joinRoom', pin, (response: unknown) => {
      if (response && typeof response === 'object' && 'error' in response) resolve(false);
      else resolve(true);
    });
  });
};