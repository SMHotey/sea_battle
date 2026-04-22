import { DoubleSide } from 'three';
import { useMobilePerformance } from '../hooks/useMobilePerformance';

export default function WaterPlane() {
  const perf = useMobilePerformance();
  
  return (
    <mesh 
      position={[0, -0.5, 0]} 
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <planeGeometry args={[20, 20, perf.isLowEnd ? 32 : 64, perf.isLowEnd ? 32 : 64]} />
      <meshStandardMaterial 
        color="#1e4a6b"
        side={DoubleSide}
        roughness={0.1}
        metalness={0.3}
      />
    </mesh>
  );
}