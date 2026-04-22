import type { Ship, Orientation, Board } from '../types';

export const BOARD_SIZE = 10;
export const FLEET = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];

export function validateShipPlacement(
  board: Board,
  shipSize: number,
  startX: number,
  startY: number,
  orientation: Orientation
): boolean {
  const cells: { x: number; y: number }[] = [];
  for (let i = 0; i < shipSize; i++) {
    const x = orientation === 'horizontal' ? startX + i : startX;
    const y = orientation === 'horizontal' ? startY : startY + i;
    if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) return false;
    cells.push({ x, y });
  }

  for (const { x, y } of cells) {
    if (board.grid[y][x] !== 'empty') return false;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
          if (board.grid[ny][nx] === 'ship') return false;
        }
      }
    }
  }
  return true;
}