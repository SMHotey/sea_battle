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
export interface ServerToClientEvents {
  roomCreated: (data: { roomId: RoomId; pin: string; playerId: PlayerId }) => void;
  roomJoined: (data: { room: Room; playerId: PlayerId }) => void;
  playerLeft: (data: { playerId: PlayerId }) => void;
  gameStateUpdate: (room: Room) => void;
  error: (message: string) => void;
  placementResult: (success: boolean, board?: Board) => void;
  fireResult: (result: { hit: boolean; x: number; y: number; shipSunk?: Ship; board: Board; turn: PlayerId | null }) => void;
  turnChanged: (currentTurn: PlayerId) => void;
  gameOver: (winnerId: PlayerId) => void;
}
export interface ClientToServerEvents {
  createRoom: (callback: (response: { roomId: string; pin: string; playerId: string }) => void) => void;
  joinRoom: (pin: string, callback: (response: { room: Room; playerId: string } | { error: string }) => void) => void;
  playerReady: (roomId: RoomId, playerId: PlayerId) => void;
  placeShip: (roomId: RoomId, playerId: PlayerId, ships: Omit<Ship, 'id' | 'hits' | 'sunk'>[]) => void;
  autoPlace: (roomId: RoomId, playerId: PlayerId) => void;
  fire: (roomId: RoomId, playerId: PlayerId, x: number, y: number) => void;
  leaveRoom: (roomId: RoomId, playerId: PlayerId) => void;
  reconnect: (roomId: RoomId, playerId: PlayerId, socketId: SocketId) => void;
}