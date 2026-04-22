import { Server, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import { Room, Player, Board, ShipType } from 'shared/src/types.js';
import { roomManager } from '../services/roomManager.js';
import { validateFullFleet, createBoardFromShips, processFire, checkAllShipsSunk } from '../services/gameLogic.js';

// Simplified autoPlace for server
function autoPlaceShips(): { size: ShipType; cells: { x: number; y: number }[] }[] {
  const BOARD_SIZE = 10;
  const FLEET: ShipType[] = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
  const grid = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill('empty'));
  const ships: { size: ShipType; cells: { x: number; y: number }[] }[] = [];
  
  for (const size of FLEET) {
    let placed = false;
    let attempts = 0;
    while (!placed && attempts < 500) {
      const orientation = Math.random() > 0.5 ? 'horizontal' : 'vertical';
      const x = Math.floor(Math.random() * BOARD_SIZE);
      const y = Math.floor(Math.random() * BOARD_SIZE);
      
      const cells: { x: number; y: number }[] = [];
      let valid = true;
      
      for (let i = 0; i < size; i++) {
        const cx = orientation === 'horizontal' ? x + i : x;
        const cy = orientation === 'horizontal' ? y : y + i;
        
        if (cx < 0 || cx >= BOARD_SIZE || cy < 0 || cy >= BOARD_SIZE) {
          valid = false;
          break;
        }
        
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx;
            const ny = cy + dy;
            if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
              if (grid[ny][nx] === 'ship') {
                valid = false;
                break;
              }
            }
          }
          if (!valid) break;
        }
        if (!valid) break;
        cells.push({ x: cx, y: cy });
      }
      
      if (valid) {
        cells.forEach(({ x: cx, y: cy }) => {
          grid[cy][cx] = 'ship';
        });
        ships.push({ size, cells });
        placed = true;
      }
      attempts++;
    }
  }
  return ships;
}

export const setupSocket = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('createRoom', async (callback) => {
      try {
        const pin = generatePin();
        const roomId = uuidv4();
        const playerId = uuidv4();
        const player: Player = {
          id: playerId,
          socketId: socket.id,
          board: createEmptyBoard(),
          ready: false,
          isHost: true,
        };
        const room: Room = {
          id: roomId,
          pin,
          hostId: playerId,
          players: new Map([[playerId, player]]),
          state: 'waiting',
          currentTurn: null,
          winner: null,
          createdAt: Date.now(),
        };
        await roomManager.saveRoom(room);
        socket.join(roomId);
        socket.data.roomId = roomId;
        socket.data.playerId = playerId;
        callback({ roomId, pin, playerId });
        io.to(roomId).emit('roomJoined', { room: serializeRoom(room), playerId });
      } catch (error) {
        console.error(error);
        callback(null as unknown as { roomId: string; pin: string; playerId: string });
      }
    });

    socket.on('joinRoom', async (pin, callback) => {
      try {
        const room = await roomManager.findRoomByPin(pin);
        if (!room || room.players.size >= 2) {
          return callback({ error: 'Room not found or full' });
        }
        const playerId = uuidv4();
        const player: Player = {
          id: playerId,
          socketId: socket.id,
          board: createEmptyBoard(),
          ready: false,
          isHost: false,
        };
        room.players.set(playerId, player);
        room.state = 'placing';
        await roomManager.saveRoom(room);
        socket.join(room.id);
        socket.data.roomId = room.id;
        socket.data.playerId = playerId;
        callback({ room: serializeRoom(room), playerId });
        io.to(room.id).emit('gameStateUpdate', serializeRoom(room));
      } catch (error) {
        callback({ error: 'Server error' });
      }
    });

    socket.on('placeShip', async (roomId, playerId, shipsData) => {
      const room = await roomManager.getRoom(roomId);
      if (!room || room.state !== 'placing') return;
      const player = room.players.get(playerId);
      if (!player) return;
      if (!validateFullFleet(shipsData)) {
        socket.emit('error', 'Invalid fleet composition');
        return;
      }
      try {
        const board = createBoardFromShips(shipsData);
        player.board = board;
        await roomManager.saveRoom(room);
        io.to(roomId).emit('gameStateUpdate', serializeRoom(room));
      } catch (e) {
        socket.emit('error', 'Invalid ship placement');
      }
    });

    socket.on('autoPlace', async (roomId, playerId) => {
      const room = await roomManager.getRoom(roomId);
      if (!room || room.state !== 'placing') return;
      const player = room.players.get(playerId);
      if (!player) return;
      const ships = autoPlaceShips();
      player.board = createBoardFromShips(ships.map((s) => ({ size: s.size as ShipType, cells: s.cells })));
      await roomManager.saveRoom(room);
      io.to(roomId).emit('gameStateUpdate', serializeRoom(room));
    });

    socket.on('playerReady', async (roomId, playerId) => {
      const room = await roomManager.getRoom(roomId);
      if (!room) return;
      const player = room.players.get(playerId);
      if (!player) return;
      if (player.board.ships.length !== 10) {
        socket.emit('error', 'Fleet not fully placed');
        return;
      }
      player.ready = true;
      const allReady = [...room.players.values()].every(p => p.ready);
      if (allReady && room.players.size === 2) {
        room.state = 'playing';
        const playerIds = [...room.players.keys()];
        room.currentTurn = playerIds[Math.floor(Math.random() * playerIds.length)];
      }
      await roomManager.saveRoom(room);
      io.to(roomId).emit('gameStateUpdate', serializeRoom(room));
    });

    socket.on('fire', async (roomId, playerId, x, y) => {
      const room = await roomManager.getRoom(roomId);
      if (!room || room.state !== 'playing') return;
      if (room.currentTurn !== playerId) {
        socket.emit('error', 'Not your turn');
        return;
      }
      const opponentId = [...room.players.keys()].find(id => id !== playerId);
      if (!opponentId) return;
      const opponent = room.players.get(opponentId)!;
      const result = processFire(opponent.board, x, y);
      if (!result.hit) {
        room.currentTurn = opponentId;
      }
      if (checkAllShipsSunk(opponent.board)) {
        room.state = 'gameover';
        room.winner = playerId;
      }
      await roomManager.saveRoom(room);
      io.to(roomId).emit('fireResult', {
        hit: result.hit,
        x,
        y,
        shipSunk: result.shipSunk,
        board: opponent.board,
        turn: room.currentTurn,
      });
      io.to(roomId).emit('gameStateUpdate', serializeRoom(room));
      if (room.state === 'gameover') {
        io.to(roomId).emit('gameOver', playerId);
      }
    });

    socket.on('reconnect', async (roomId, playerId, newSocketId) => {
      const room = await roomManager.getRoom(roomId);
      if (!room) {
        socket.emit('error', 'Room not found');
        return;
      }
      const player = room.players.get(playerId);
      if (!player) {
        socket.emit('error', 'Player not in room');
        return;
      }
      player.socketId = newSocketId;
      player.disconnected = false;
      socket.join(roomId);
      socket.data.roomId = roomId;
      socket.data.playerId = playerId;
      await roomManager.saveRoom(room);
      socket.emit('gameStateUpdate', serializeRoom(room));
      io.to(roomId).emit('gameStateUpdate', serializeRoom(room));
    });

    socket.on('disconnect', async () => {
      const { roomId, playerId } = socket.data as { roomId?: string; playerId?: string };
      if (roomId && playerId) {
        const room = await roomManager.getRoom(roomId);
        if (room) {
          const player = room.players.get(playerId);
          if (player) {
            player.disconnected = true;
            await roomManager.saveRoom(room);
            io.to(roomId).emit('playerLeft', { playerId });
          }
        }
      }
    });
  });
};

function generatePin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function createEmptyBoard(): Board {
  const grid: Board['grid'] = Array(10).fill(null).map(() => Array(10).fill('empty'));
  return { grid, ships: [] };
}

function serializeRoom(room: Room): Record<string, unknown> {
  return {
    ...room,
    players: Array.from(room.players.entries()).reduce((obj, [key, val]) => {
      obj[key] = val;
      return obj;
    }, {} as Record<string, Player>),
  };
}