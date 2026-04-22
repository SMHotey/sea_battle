import { Board, Ship } from '../types.js';
export const BOARD_SIZE = 10;
export const FLEET = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
export function validateFullFleet(ships: Omit<Ship, 'id' | 'hits' | 'sunk'>[]): boolean {
  const counts = new Map<number, number>();
  ships.forEach(ship => counts.set(ship.size, (counts.get(ship.size) || 0) + 1));
  const required = FLEET.reduce((acc, size) => {
    acc[size] = (acc[size] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);
  return Object.entries(required).every(([size, count]) => counts.get(Number(size)) === count);
}
export function createBoardFromShips(ships: Omit<Ship, 'id' | 'hits' | 'sunk'>[]): Board {
  const grid: Board['grid'] = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill('empty'));
  const newShips: Ship[] = ships.map((ship, idx) => ({
    id: `ship-${idx}-${Date.now()}`,
    size: ship.size,
    cells: ship.cells,
    hits: 0,
    sunk: false,
  }));
  for (const ship of newShips) {
    for (const { x, y } of ship.cells) {
      if (grid[y][x] !== 'empty') throw new Error('Ships overlap');
      grid[y][x] = 'ship';
    }
  }
  return { grid, ships: newShips };
}
export function processFire(board: Board, x: number, y: number): { hit: boolean; shipSunk?: Ship } {
  const cell = board.grid[y]?.[x];
  if (!cell || cell === 'hit' || cell === 'miss') return { hit: false };
  if (cell === 'ship') {
    board.grid[y][x] = 'hit';
    const hitShip = board.ships.find(ship => ship.cells.some(c => c.x === x && c.y === y));
    if (hitShip) {
      hitShip.hits++;
      if (hitShip.hits === hitShip.size) {
        hitShip.sunk = true;
        return { hit: true, shipSunk: hitShip };
      }
    }
    return { hit: true };
  } else {
    board.grid[y][x] = 'miss';
    return { hit: false };
  }
}
export function checkAllShipsSunk(board: Board): boolean {
  return board.ships.every(ship => ship.sunk);
}