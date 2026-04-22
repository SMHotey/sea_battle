import { useGameStore } from '../store/gameStore';
import { socketService } from '../socket';
import { FLEET } from '../utils/shipValidation';
import type { Ship } from '../types';

export default function PlacementUI() {
  const room = useGameStore((s) => s.room);
  const playerId = useGameStore((s) => s.playerId);
  const localBoard = useGameStore((s) => s.localBoard);
  const setLocalBoard = useGameStore((s) => s.setLocalBoard);
  const selectedShipType = useGameStore((s) => s.selectedShipType);
  const setSelectedShipType = useGameStore((s) => s.setSelectedShipType);
  const placementOrientation = useGameStore((s) => s.placementOrientation);
  const setPlacementOrientation = useGameStore((s) => s.setPlacementOrientation);
  
  const isReady = room?.players.get(playerId!)?.ready;
  
  const remainingShips = localBoard 
    ? FLEET.filter((size: number) => {
        const placed = localBoard.ships.filter((s: Ship) => s.size === size).length;
        const required = FLEET.filter((s: number) => s === size).length;
        return placed < required;
      })
    : FLEET;

  const counts: Record<number, number> = {};
  remainingShips.forEach((s: number) => { counts[s] = (counts[s] || 0) + 1; });

  const shipSizes = [4, 3, 2, 1];

  const handleAutoPlace = () => {
    import('../utils/autoPlacement').then(({ autoPlaceShips }) => {
      const ships = autoPlaceShips();
      const grid = Array(10).fill(null).map(() => Array(10).fill('empty'));
      ships.forEach((ship: Ship) => {
        ship.cells.forEach(({ x, y }: { x: number; y: number }) => { grid[y][x] = 'ship'; });
      });
      setLocalBoard({ grid, ships });
    });
  };

  const handleReady = () => {
    if (!localBoard || remainingShips.length > 0) return;
    socketService.emit('placeShip', room!.id, playerId!, localBoard.ships.map((s: Ship) => ({
      size: s.size,
      cells: s.cells,
    })));
    socketService.emit('playerReady', room!.id, playerId!);
  };

  return (
    <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-black/60 backdrop-blur-md p-4 rounded-xl text-white">
      <h3 className="text-lg font-semibold mb-2">Расстановка флота</h3>
      <div className="flex gap-2 mb-4">
        {shipSizes.map((size) => (
          <button
            key={size}
            className={`flex-1 py-2 rounded ${selectedShipType === size ? 'bg-blue-600' : 'bg-gray-700'} ${(counts[size] || 0) === 0 && 'opacity-50 cursor-not-allowed'}`}
            disabled={(counts[size] || 0) === 0}
            onClick={() => setSelectedShipType(size as 1 | 2 | 3 | 4)}
          >
            {size} ({counts[size] || 0})
          </button>
        ))}
      </div>
      <div className="flex gap-2 mb-4">
        <button 
          onClick={() => setPlacementOrientation(placementOrientation === 'horizontal' ? 'vertical' : 'horizontal')} 
          className="flex-1 bg-gray-700 py-2 rounded"
        >
          Поворот {placementOrientation === 'horizontal' ? '↔' : '↕'}
        </button>
        <button 
          onClick={handleAutoPlace}
          className="flex-1 bg-green-600 py-2 rounded"
        >
          Авто
        </button>
      </div>
      <button
        onClick={handleReady}
        disabled={remainingShips.length > 0 || isReady}
        className={`w-full py-3 rounded font-bold ${remainingShips.length === 0 && !isReady ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-600 cursor-not-allowed'}`}
      >
        {isReady ? 'Ожидание противника...' : 'Готов'}
      </button>
    </div>
  );
}