import { create } from 'zustand';
import type { Room, PlayerId, Board, Ship } from '../types';

interface GameStore {
  socket: unknown | null;
  room: Room | null;
  playerId: PlayerId | null;
  isConnected: boolean;
  error: string | null;
  localBoard: Board | null;
  selectedShipType: Ship['size'] | null;
  placementOrientation: 'horizontal' | 'vertical';
  isDragging: boolean;
  setSocket: (socket: unknown) => void;
  setRoom: (room: Room | null) => void;
  setPlayerId: (id: PlayerId | null) => void;
  setConnected: (status: boolean) => void;
  setError: (error: string | null) => void;
  setLocalBoard: (board: Board | null) => void;
  setSelectedShipType: (type: Ship['size'] | null) => void;
  setPlacementOrientation: (orientation: 'horizontal' | 'vertical') => void;
  setIsDragging: (dragging: boolean) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  socket: null,
  room: null,
  playerId: null,
  isConnected: false,
  error: null,
  localBoard: null,
  selectedShipType: null,
  placementOrientation: 'horizontal',
  isDragging: false,
  setSocket: (socket) => set({ socket }),
  setRoom: (room) => set({ room }),
  setPlayerId: (id) => set({ playerId: id }),
  setConnected: (status) => set({ isConnected: status }),
  setError: (error) => set({ error }),
  setLocalBoard: (board) => set({ localBoard: board }),
  setSelectedShipType: (type) => set({ selectedShipType: type }),
  setPlacementOrientation: (orientation) => set({ placementOrientation: orientation }),
  setIsDragging: (dragging) => set({ isDragging: dragging }),
}));