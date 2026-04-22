import { useGameStore } from '../store/gameStore';

export default function GameHUD() {
  const room = useGameStore((s) => s.room);
  const playerId = useGameStore((s) => s.playerId);
  
  if (!room) return null;
  
  const playersArray = Array.from(room.players.values());
  const player = playersArray.find(p => p.id === playerId);
  const opponent = playersArray.find(p => p.id !== playerId);
  const isMyTurn = room.state === 'playing' && room.currentTurn === playerId;
  const winner = room.winner ? room.players.get(room.winner) : null;

  return (
    <>
      <div className="absolute top-4 left-4 right-4 flex justify-between text-white">
        <div className="bg-black/40 p-3 rounded-lg backdrop-blur">
          <div>Вы {player?.ready ? '✅' : '⏳'}</div>
          <div>PIN: {room.pin}</div>
        </div>
        <div className="bg-black/40 p-3 rounded-lg backdrop-blur">
          <div>Противник {opponent?.ready ? '✅' : '⏳'}</div>
          <div>Статус: {room.state}</div>
        </div>
      </div>
      {room.state === 'playing' && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-black/50 text-white px-6 py-2 rounded-full backdrop-blur">
          {isMyTurn ? 'Ваш ход' : 'Ход противника'}
        </div>
      )}
      {room.state === 'gameover' && winner && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-gray-900 p-8 rounded-2xl text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              {winner.id === playerId ? '🏆 Победа!' : '😔 Поражение'}
            </h2>
            <button
              className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg text-white"
              onClick={() => window.location.reload()}
            >
              Новая игра
            </button>
          </div>
        </div>
      )}
    </>
  );
}