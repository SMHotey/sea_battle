export type RoomId = string;
export type PlayerId = string;
export type SocketId = string;
export type CellState = 'empty' | 'ship' | 'hit' | 'miss';
export type ShipType = 1 | 2 | 3 | 4;
export type Orientation = 'horizontal' | 'vertical';

export interface Ship {
  id: string;
  size: ShipType;
  cells: { x: number; y: number }[];
  hits: number;
  sunk: boolean;
}

export interface Board {
  grid: CellState[][];
  ships: Ship[];
}

export interface Player {
  id: PlayerId;
  socketId: SocketId;
  board: Board;
  ready: boolean;
  isHost: boolean;
  disconnected?: boolean;
}

export type RoomState = 'waiting' | 'placing' | 'ready' | 'playing' | 'gameover';

export interface Room {
  id: RoomId;
  pin: string;
  hostId: PlayerId;
  players: Map<PlayerId, Player>;
  state: RoomState;
  currentTurn: PlayerId | null;
  winner: PlayerId | null;
  createdAt: number;
}