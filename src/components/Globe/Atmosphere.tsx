import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const Atmosphere = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0005;
    }
  });

  return (
    <mesh ref={meshRef} scale={1.05}>
      <sphereGeometry args={[2, 64, 64]} />
      <meshBasicMaterial
        color="#00d4ff"
        transparent
        opacity={0.15}
        side={THREE.BackSide}
      />
    </mesh>
  );
};
