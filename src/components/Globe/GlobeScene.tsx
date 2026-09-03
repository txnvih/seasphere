import { Suspense, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { Earth } from './Earth';
import { Atmosphere } from './Atmosphere';
import { CityMarker } from './CityMarker';
import { GlobeErrorBoundary } from './GlobeErrorBoundary';
import { allCities, CityData } from '@/data/cities';

interface CameraControllerProps {
  targetPosition: THREE.Vector3;
  targetLookAt: THREE.Vector3;
  isZooming: boolean;
}

const CameraController = ({ targetPosition, targetLookAt, isZooming }: CameraControllerProps) => {
  const { camera } = useThree();
  
  useFrame(() => {
    if (isZooming) {
      camera.position.lerp(targetPosition, 0.02);
      const currentLookAt = new THREE.Vector3();
      camera.getWorldDirection(currentLookAt);
      camera.lookAt(targetLookAt);
    }
  });
  
  return null;
};

interface GlobeContentProps {
  onCityClick: (city: CityData) => void;
  filterType: 'all' | 'freshwater' | 'coastal';
}

const GlobeContent = ({ onCityClick, filterType }: GlobeContentProps) => {
  const [isZooming, setIsZooming] = useState(true);
  const groupRef = useRef<THREE.Group>(null);
  
  // Filter cities based on water type
  const filteredCities = allCities.filter(city => {
    if (filterType === 'all') return true;
    if (filterType === 'freshwater') return city.waterType === 'freshwater' || city.waterType === 'both';
    if (filterType === 'coastal') return city.waterType === 'coastal' || city.waterType === 'both';
    return true;
  });

  // India center coordinates converted to camera position
  const indiaCameraPosition = new THREE.Vector3(4, 2, 3);
  const centerLookAt = new THREE.Vector3(0, 0, 0);

  useEffect(() => {
    // Start zooming to India after a delay
    const timer = setTimeout(() => {
      setIsZooming(true);
    }, 500);
    
    // Stop zooming after reaching destination
    const stopTimer = setTimeout(() => {
      setIsZooming(false);
    }, 4000);
    
    return () => {
      clearTimeout(timer);
      clearTimeout(stopTimer);
    };
  }, []);

  // Rotate globe to show India
  useFrame(() => {
    if (groupRef.current && isZooming) {
      // Rotate to face India (approximately 78° longitude)
      const targetRotation = -1.4; // radians
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotation,
        0.02
      );
    }
  });

  return (
    <>
      <CameraController 
        targetPosition={indiaCameraPosition}
        targetLookAt={centerLookAt}
        isZooming={isZooming}
      />
      
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={45} />
      
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 3, 5]} intensity={1} />
      <pointLight position={[-5, -3, -5]} intensity={0.5} color="#00d4ff" />
      
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <group ref={groupRef}>
        <Earth />
        <Atmosphere />
        
        {/* City markers */}
        {filteredCities.map((city) => (
          <CityMarker
            key={city.id}
            city={city}
            onClick={onCityClick}
          />
        ))}
      </group>
      
      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={3}
        maxDistance={12}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
      />
    </>
  );
};

interface GlobeSceneProps {
  filterType: 'all' | 'freshwater' | 'coastal';
}

export const GlobeScene = ({ filterType }: GlobeSceneProps) => {
  const navigate = useNavigate();

  const handleCityClick = (city: CityData) => {
    navigate(`/city/${city.id}`);
  };

  return (
    <div className="w-full h-full">
      <GlobeErrorBoundary>
        <Canvas>
          <Suspense fallback={null}>
            <GlobeContent onCityClick={handleCityClick} filterType={filterType} />
          </Suspense>
        </Canvas>
      </GlobeErrorBoundary>
    </div>
  );
};
