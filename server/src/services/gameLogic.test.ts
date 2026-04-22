import { describe, it, expect, beforeEach } from 'vitest';
import {
  validateFullFleet,
  createBoardFromShips,
  processFire,
  checkAllShipsSunk,
  BOARD_SIZE,
  FLEET,
} from '../services/gameLogic';

describe('gameLogic', () => {
  describe('validateFullFleet', () => {
    it('should return true for complete valid fleet', () => {
      const ships = [
        { size: 4, cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }] },
        { size: 3, cells: [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }] },
        { size: 3, cells: [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }] },
        { size: 2, cells: [{ x: 0, y: 3 }, { x: 1, y: 3 }] },
        { size: 2, cells: [{ x: 0, y: 4 }, { x: 1, y: 4 }] },
        { size: 2, cells: [{ x: 0, y: 5 }, { x: 1, y: 5 }] },
        { size: 1, cells: [{ x: 0, y: 6 }] },
        { size: 1, cells: [{ x: 0, y: 7 }] },
        { size: 1, cells: [{ x: 0, y: 8 }] },
        { size: 1, cells: [{ x: 0, y: 9 }] },
      ];

      expect(validateFullFleet(ships)).toBe(true);
    });

    it('should return false for incomplete fleet', () => {
      const ships = [
        { size: 4, cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }] },
        // Missing other ships
      ];

      expect(validateFullFleet(ships)).toBe(false);
    });

    it('should return false for wrong ship count', () => {
      const ships = [
        { size: 4, cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }] },
        { size: 3, cells: [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }] },
        { size: 3, cells: [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }] },
        { size: 3, cells: [{ x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }] }, // Extra size 3
        { size: 2, cells: [{ x: 0, y: 4 }, { x: 1, y: 4 }] },
        { size: 2, cells: [{ x: 0, y: 5 }, { x: 1, y: 5 }] },
        { size: 2, cells: [{ x: 0, y: 6 }, { x: 1, y: 6 }] },
        { size: 1, cells: [{ x: 0, y: 7 }] },
        { size: 1, cells: [{ x: 0, y: 8 }] },
        { size: 1, cells: [{ x: 0, y: 9 }] },
      ];

      expect(validateFullFleet(ships)).toBe(false);
    });
  });

  describe('createBoardFromShips', () => {
    it('should create board with ships placed', () => {
      const ships = [
        { size: 4, cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }] },
        { size: 3, cells: [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }] },
        { size: 3, cells: [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }] },
        { size: 2, cells: [{ x: 0, y: 3 }, { x: 1, y: 3 }] },
        { size: 2, cells: [{ x: 0, y: 4 }, { x: 1, y: 4 }] },
        { size: 2, cells: [{ x: 0, y: 5 }, { x: 1, y: 5 }] },
        { size: 1, cells: [{ x: 0, y: 6 }] },
        { size: 1, cells: [{ x: 0, y: 7 }] },
        { size: 1, cells: [{ x: 0, y: 8 }] },
        { size: 1, cells: [{ x: 0, y: 9 }] },
      ];

      const board = createBoardFromShips(ships);

      expect(board.grid).toHaveLength(BOARD_SIZE);
      expect(board.ships).toHaveLength(10);
      expect(board.grid[0][0]).toBe('ship');
    });

    it('should throw if ships overlap', () => {
      const ships = [
        { size: 2, cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }] },
        { size: 2, cells: [{ x: 1, y: 0 }, { x: 2, y: 0 }] }, // Overlaps at (1, 0)
      ];

      expect(() => createBoardFromShips(ships)).toThrow('Ships overlap');
    });
  });

  describe('processFire', () => {
    let board: ReturnType<typeof createBoardFromShips>;

    beforeEach(() => {
      const ships = [
        { size: 2, cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }] },
        { size: 1, cells: [{ x: 0, y: 1 }] },
      ];
      board = createBoardFromShips(ships);
    });

    it('should return hit true when hitting a ship', () => {
      const result = processFire(board, 0, 0);

      expect(result.hit).toBe(true);
      expect(board.grid[0][0]).toBe('hit');
    });

    it('should return hit false when hitting empty cell', () => {
      const result = processFire(board, 5, 5);

      expect(result.hit).toBe(false);
      expect(board.grid[5][5]).toBe('miss');
    });

    it('should return hit false when hitting already hit cell', () => {
      processFire(board, 0, 0); // First hit
      const result = processFire(board, 0, 0); // Second hit on same

      expect(result.hit).toBe(false);
    });

    it('should return shipSunk when ship is destroyed', () => {
      // Size 1 ship - destroyed on first hit
      const ships = [
        { size: 1, cells: [{ x: 0, y: 0 }] },
      ];
      const board = createBoardFromShips(ships);
      const result = processFire(board, 0, 0);

      expect(result.hit).toBe(true);
      expect(result.shipSunk).toBeDefined();
    });

    it('should return shipSunk when multi-cell ship is fully hit', () => {
      // Size 2 ship - need to hit both cells
      const ships = [
        { size: 2, cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }] },
      ];
      const board = createBoardFromShips(ships);
      
      processFire(board, 0, 0); // First hit
      const result = processFire(board, 1, 0); // Second hit - should sink

      expect(result.hit).toBe(true);
      expect(result.shipSunk).toBeDefined();
    });
  });

  describe('checkAllShipsSunk', () => {
    it('should return false when ships remain', () => {
      const ships = [
        { size: 1, cells: [{ x: 0, y: 0 }] },
      ];
      const board = createBoardFromShips(ships);

      expect(checkAllShipsSunk(board)).toBe(false);
    });

    it('should return true when all ships sunk', () => {
      const ships = [
        { size: 1, cells: [{ x: 0, y: 0 }] },
      ];
      const board = createBoardFromShips(ships);
      processFire(board, 0, 0); // Hit the only ship

      expect(checkAllShipsSunk(board)).toBe(true);
    });
  });

  describe('BOARD_SIZE and FLEET constants', () => {
    it('should have correct board size', () => {
      expect(BOARD_SIZE).toBe(10);
    });

    it('should have correct fleet composition', () => {
      expect(FLEET).toHaveLength(10);
      expect(FLEET).toContain(4);
      expect(FLEET).toContain(3);
      expect(FLEET.filter(x => x === 2)).toHaveLength(3);
      expect(FLEET.filter(x => x === 1)).toHaveLength(4);
    });
  });
});