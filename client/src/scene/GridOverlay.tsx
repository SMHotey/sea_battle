import { BufferGeometry, LineBasicMaterial, BufferAttribute } from 'three';
import { useMemo } from 'react';

export default function GridOverlay() {
  const grid = useMemo(() => {
    const size = 10;
    const divisions = 10;
    const step = size / divisions;
    const vertices: number[] = [];
    
    for (let i = 0; i <= divisions; i++) {
      const offset = -size/2 + i * step;
      vertices.push(offset, 0.01, -size/2);
      vertices.push(offset, 0.01, size/2);
      vertices.push(-size/2, 0.01, offset);
      vertices.push(size/2, 0.01, offset);
    }
    
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3));
    return geometry;
  }, []);

  const material = useMemo(() => new LineBasicMaterial({ color: '#4a8bba', transparent: true, opacity: 0.3 }), []);

  return <primitive object={grid} attach="geometry" />;
}