import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float, Stars, Sparkles, Ring } from '@react-three/drei';
import * as THREE from 'three';
import { SOLAR_RADIUS } from '../engine/physics';

interface Props {
  state: {
    phase: string;
    radius: number;
    temperature: number;
    mass: number;
  };
}

// Mitchell Charity's Blackbody approximation for Kelvin -> RGB
const kelvinToRGB = (temp: number) => {
  let t = temp / 100;
  let r, g, b;

  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    if (t <= 19) {
      b = 0;
    } else {
      b = 138.5177312231 * Math.log(t - 10) - 305.0447927307;
    }
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }

  const clamp = (v: number) => Math.min(255, Math.max(0, v));
  return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
};

export const CelestialBody = ({ state }: Props) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const diskRef = useRef<THREE.Mesh>(null);
  const lerpScale = useRef(1.5);
  
  // Calculate a visual scale based on physical radius, but clamped for the viewport
  const targetScale = useMemo(() => {
      if (state.phase === 'CLOUD') return 4;
      if (state.phase === 'BLACK_HOLE') return 0.5;
      
      // Safety check for radius
      const r = isNaN(state.radius) || state.radius <= 0 ? SOLAR_RADIUS : state.radius;
      
      // Map stellar radius (from 0.1 to 100+ Solar Radii) to a 1-5 range
      const s = 1 + Math.log10(r / SOLAR_RADIUS + 1);
      return isFinite(s) ? s : 1.5;
  }, [state.phase, state.radius]);

  useFrame(() => {
    // Smoothly interpolate the visual scale for transitions
    lerpScale.current = THREE.MathUtils.lerp(lerpScale.current, targetScale, 0.05);
    
    if (meshRef.current) {
      meshRef.current.scale.setScalar(lerpScale.current);
      meshRef.current.rotation.y += 0.005;
      if (state.phase === 'CLOUD') meshRef.current.rotation.x += 0.002;
    }
    
    if (state.phase === 'BLACK_HOLE' && meshRef.current) {
        // Special case: BH event horizon should be very small
        const sizeFactor = Math.max(0.01, state.radius / 1e4);
        meshRef.current.scale.setScalar(sizeFactor);
        if (diskRef.current) {
            diskRef.current.rotation.z += 0.01;
        }
    }
  });

  const color = useMemo(() => {
    if (state.phase === 'CLOUD') return '#446688';
    if (state.phase === 'BLACK_HOLE') {
        // Hawking radiation is thermal. 
        // As BH shrinks, T goes to billions of Kelvin (Gamma rays -> White/Blue)
        return kelvinToRGB(Math.min(40000, state.temperature));
    }
    return kelvinToRGB(state.temperature);
  }, [state.phase, state.temperature]);

  return (
    <>
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {state.phase === 'CLOUD' && (
        <group>
          {/* Volumetric Gas Effect */}
          <Sparkles count={800} scale={10} size={6} speed={0.3} color="#446688" />
          <Sparkles count={400} scale={7} size={4} speed={0.6} color="#00d4ff" />
          <mesh>
            <sphereGeometry args={[5, 32, 32]} />
            <meshBasicMaterial color="#00d4ff" transparent opacity={0.05} />
          </mesh>
          <mesh rotation={[1, 0, 1]}>
            <sphereGeometry args={[4.5, 32, 32]} />
            <meshBasicMaterial color="#446688" transparent opacity={0.03} />
          </mesh>
        </group>
      )}

      {state.phase === 'BLACK_HOLE' && (
        <group>
          {/* Einstein Ring (Gravitational Lensing approximation) */}
          <Ring args={[2.1 * (state.radius/1e4 + 0.5), 2.15 * (state.radius/1e4 + 0.5), 64]}>
            <meshBasicMaterial color={color} transparent opacity={0.3} side={THREE.DoubleSide} />
          </Ring>

          {/* Relativistic Accretion Disk with Doppler Beaming (one side brighter) */}
          <group rotation={[Math.PI / 2.5, 0, 0]}>
            <mesh ref={diskRef}>
              <torusGeometry args={[1.5 * (state.radius / 1e4 + 0.5), 0.1, 2, 100]} />
              <meshStandardMaterial 
                color={color} 
                emissive={color} 
                emissiveIntensity={Math.min(30, 8 + state.temperature / 1e10)} 
                transparent
                opacity={0.8}
              />
            </mesh>
          </group>

          <Sparkles 
            count={600} 
            scale={5} 
            size={Math.min(8, 2 + state.temperature / 1e11)} 
            speed={Math.min(4, 1 + state.temperature / 1e11)} 
            color={color} 
          />

          {/* Gamma Ray Jets (Toned down but sharp) */}
          {state.temperature > 1e11 && (
            <group>
                <mesh position={[0, 5, 0]}><cylinderGeometry args={[0.01, 0.4, 10, 16]} /><meshBasicMaterial color="white" transparent opacity={0.3} /></mesh>
                <mesh position={[0, -5, 0]}><cylinderGeometry args={[0.4, 0.01, 10, 16]} /><meshBasicMaterial color="white" transparent opacity={0.3} /></mesh>
            </group>
          )}
        </group>
      )}

      {state.phase !== 'EVAPORATED' && (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <Sphere ref={meshRef} args={[1, 64, 64]}>
            {state.phase === 'BLACK_HOLE' ? (
              <meshBasicMaterial color="black" />
            ) : (
              <MeshDistortMaterial
                color={color}
                emissive={color}
                emissiveIntensity={state.phase === 'RED_GIANT' ? 3 : 2}
                distort={state.phase === 'RED_GIANT' ? 0.4 : 0.2}
                speed={2}
              />
            )}
          </Sphere>
        </Float>
      )}

      {state.phase === 'EVAPORATED' && (
        <group>
            <Sparkles count={2000} scale={15} size={20} speed={10} color="#ffffff" />
            <pointLight intensity={10} color="white" />
        </group>
      )}

      {state.phase !== 'EVAPORATED' && (
        <mesh scale={lerpScale.current * 1.3}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.1} />
        </mesh>
      )}

      <ambientLight intensity={0.1} />
      <pointLight position={[10, 10, 10]} intensity={2} color={color} />
    </>
  );
};
