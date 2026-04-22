import type { Board, Ship, Orientation } from '../types';
import { validateShipPlacement, BOARD_SIZE, FLEET } from './shipValidation';

export function autoPlaceShips(): Ship[] {
  const board: Board = { 
    grid: Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill('empty')), 
    ships: [] 
  };
  const ships: Ship[] = [];
  const shipSizes = [...FLEET].sort((a, b) => b - a);

  for (const size of shipSizes) {
    let placed = false;
    let attempts = 0;
    while (!placed && attempts < 500) {
      const orientation: Orientation = Math.random() > 0.5 ? 'horizontal' : 'vertical';
      const x = Math.floor(Math.random() * BOARD_SIZE);
      const y = Math.floor(Math.random() * BOARD_SIZE);
      
      if (validateShipPlacement(board, size, x, y, orientation)) {
        const cells: { x: number; y: number }[] = [];
        for (let i = 0; i < size; i++) {
          const cellX = orientation === 'horizontal' ? x + i : x;
          const cellY = orientation === 'horizontal' ? y : y + i;
          board.grid[cellY][cellX] = 'ship';
          cells.push({ x: cellX, y: cellY });
        }
        const ship: Ship = {
          id: `ship-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          size: size as Ship['size'],
          cells,
          hits: 0,
          sunk: false,
        };
        ships.push(ship);
        board.ships.push(ship);
        placed = true;
      }
      attempts++;
    }
    if (!placed) return autoPlaceShips();
  }
  return ships;
}