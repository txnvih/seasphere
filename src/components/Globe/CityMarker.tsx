import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { CityData, getPollutionColor } from '@/data/cities';

interface CityMarkerProps {
  city: CityData;
  onClick: (city: CityData) => void;
  globeRadius?: number;
}

// Convert lat/lng to 3D position on sphere
const latLngToVector3 = (lat: number, lng: number, radius: number): THREE.Vector3 => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  
  return new THREE.Vector3(x, y, z);
};

export const CityMarker = ({ city, onClick, globeRadius = 2 }: CityMarkerProps) => {
  const markerRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  const position = useMemo(() => 
    latLngToVector3(city.lat, city.lng, globeRadius + 0.02),
    [city.lat, city.lng, globeRadius]
  );
  
  const color = useMemo(() => getPollutionColor(city.pollutionLevel), [city.pollutionLevel]);

  useFrame(() => {
    if (markerRef.current) {
      markerRef.current.scale.setScalar(hovered ? 1.5 : 1);
    }
  });

  return (
    <group position={position}>
      {/* Main marker */}
      <mesh
        ref={markerRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick(city);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.015, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      
      {/* Hover tooltip */}
      {hovered && (
        <Html distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div className="bg-card/95 backdrop-blur-sm border border-primary/30 rounded-lg p-3 min-w-[180px] shadow-xl">
            <h3 className="font-semibold text-primary text-sm">{city.name}</h3>
            <p className="text-xs text-muted-foreground">{city.state}</p>
            <div className="mt-2 flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-xs capitalize">{city.pollutionLevel} Pollution</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Index: {city.pollutionIndex}/100
            </p>
            <p className="text-xs text-cyan-glow mt-2">Click to view details →</p>
          </div>
        </Html>
      )}
    </group>
  );
};
