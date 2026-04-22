import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGameStore } from './store/gameStore';
import Scene from './scene/Scene';
import Lobby from './components/Lobby';
import PlacementUI from './components/PlacementUI';
import GameHUD from './components/GameHUD';
import { initSocket } from './socket';
import { useMobilePerformance } from './hooks/useMobilePerformance';

function App() {
  const setSocket = useGameStore((s) => s.setSocket);
  const room = useGameStore((s) => s.room);
  const [loading, setLoading] = useState(true);
  const perf = useMobilePerformance();

  useEffect(() => {
    const socket = initSocket();
    setSocket(socket);
    setLoading(false);
    return () => {
      socket.disconnect();
    };
  }, [setSocket]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center text-white bg-[#0a192f]">
        Загрузка...
      </div>
    );
  }

  const isPlacingPhase = room?.state === 'placing' || room?.state === 'waiting';
  const isPlaying = room?.state === 'playing' || room?.state === 'gameover';

  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows
        camera={{ position: [12, 8, 12], fov: 45 }}
        performance={{ min: 0.5 }}
        gl={{ antialias: !perf.isLowEnd }}
      >
        <Scene />
      </Canvas>
      
      <div className="absolute inset-0 pointer-events-none">
        <div className="pointer-events-auto">
          {!room ? (
            <Lobby />
          ) : (
            <>
              {isPlacingPhase && <PlacementUI />}
              {isPlaying && <GameHUD />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;