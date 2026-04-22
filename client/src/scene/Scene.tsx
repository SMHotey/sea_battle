import { Suspense, useState, useCallback, useEffect } from 'react';
import { Environment, PerspectiveCamera } from '@react-three/drei';
import type { Socket } from 'socket.io-client';
import WaterPlane from './WaterPlane';
import GridOverlay from './GridOverlay';
import { useMobilePerformance } from '../hooks/useMobilePerformance';
import { useGameStore } from '../store/gameStore';
import { useAudio } from '../hooks/useAudio';
import { useHaptics } from '../hooks/useHaptics';

interface EffectInstance {
  id: string;
  type: 'hit' | 'miss' | 'destroy';
  position: [number, number, number];
}

interface FireResultData {
  hit: boolean;
  x: number;
  y: number;
  shipSunk?: unknown;
}

export default function Scene() {
  const perf = useMobilePerformance();
  const socket = useGameStore((s) => s.socket) as Socket | null;
  const { play } = useAudio();
  const { trigger } = useHaptics();
  const [effects, setEffects] = useState<EffectInstance[]>([]);

  useEffect(() => {
    if (!socket) return;
    
    const handleFireResult = ({ hit, x, y, shipSunk }: FireResultData) => {
      const worldPos: [number, number, number] = [x - 5 + 0.5, 0.1, y - 5 + 0.5];
      const effectId = `${Date.now()}-${Math.random()}`;
      
      if (hit) {
        setEffects(prev => [...prev, { id: effectId, type: shipSunk ? 'destroy' : 'hit', position: worldPos }]);
        play(shipSunk ? 'destroy' : 'hit');
        trigger(shipSunk ? 'destroy' : 'hit');
      } else {
        setEffects(prev => [...prev, { id: effectId, type: 'miss', position: worldPos }]);
        play('miss');
        trigger('miss');
      }
    };

    socket.on('fireResult', handleFireResult);

    return () => {
      socket.off('fireResult', handleFireResult);
    };
  }, [socket, play, trigger]);

  const removeEffect = useCallback((id: string) => {
    setEffects(prev => prev.filter(e => e.id !== id));
  }, []);

  return (
    <>
      <PerspectiveCamera makeDefault position={[12, 8, 12]} fov={45} />
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 20, 5]}
        intensity={1.2}
        castShadow={!perf.isLowEnd}
        shadow-mapSize={perf.isLowEnd ? 512 : 1024}
      />
      <pointLight position={[-5, 5, 5]} intensity={0.5} />
      <Suspense fallback={null}>
        <WaterPlane />
        <GridOverlay />
        <Environment preset="sunset" />
      </Suspense>
      {effects.map(effect => (
        <HitMarker 
          key={effect.id} 
          effect={effect} 
          onComplete={() => removeEffect(effect.id)} 
        />
      ))}
    </>
  );
}

function HitMarker({ effect, onComplete }: { effect: EffectInstance; onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, effect.type === 'destroy' ? 1000 : 600);
    return () => clearTimeout(timer);
  }, [effect.type, onComplete]);

  const color = effect.type === 'miss' ? '#9ca3af' : effect.type === 'destroy' ? '#ff6600' : '#ef4444';
  const height = effect.type === 'miss' ? 0.02 : 0.1;
  const size = effect.type === 'miss' ? 0.4 : 0.6;

  return (
    <mesh position={effect.position}>
      <boxGeometry args={[size, size, height]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}