import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getReliefContourTexture } from './proceduralTextures';

const HUB_ORIGIN = new THREE.Vector3(0.2, 0.18, -0.15);

const REGIONAL_ROUTES = [
  {
    name: 'Kandy Corridor',
    end: [-1.05, 0.16, 0.95],
    arcHeight: 0.95,
    color: '#0F764A',
    speed: 0.42,
    phase: 0.0,
  },
  {
    name: 'Kurunegala Hub',
    end: [-1.85, 0.16, 0.15],
    arcHeight: 1.15,
    color: '#D97706',
    speed: 0.36,
    phase: 0.25,
  },
  {
    name: 'Colombo Metro',
    end: [-1.65, 0.16, 1.95],
    arcHeight: 1.45,
    color: '#0F764A',
    speed: 0.3,
    phase: 0.5,
  },
  {
    name: 'Dambulla Wholesale',
    end: [-0.45, 0.16, -1.65],
    arcHeight: 0.9,
    color: '#D97706',
    speed: 0.46,
    phase: 0.7,
  },
  {
    name: 'Badulla & Eastern',
    end: [1.65, 0.16, 1.05],
    arcHeight: 1.1,
    color: '#0F764A',
    speed: 0.38,
    phase: 0.4,
  },
];

export default function DispatchHubModel({ reducedMotion = false }) {
  const pulseMeshRefs = useRef([]);
  const contourMap = useMemo(() => getReliefContourTexture(), []);

  const routeData = useMemo(() => {
    return REGIONAL_ROUTES.map((route) => {
      const endVec = new THREE.Vector3(...route.end);
      const midVec = HUB_ORIGIN.clone()
        .add(endVec)
        .multiplyScalar(0.5);
      midVec.y += route.arcHeight;
      const curve = new THREE.QuadraticBezierCurve3(HUB_ORIGIN, midVec, endVec);
      const tubeGeom = new THREE.TubeGeometry(curve, 36, 0.022, 10, false);
      return {
        ...route,
        endVec,
        curve,
        tubeGeom,
      };
    });
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    routeData.forEach((r, idx) => {
      const mesh = pulseMeshRefs.current[idx];
      if (!mesh) return;
      const progress = (t * r.speed + r.phase) % 1;
      const pt = r.curve.getPointAt(progress);
      mesh.position.copy(pt);
    });
  });

  return (
    <group position={[0, -0.32, 0]}>
      {/* Clean Matte-Alabaster Architectural Relief Map Slab (#E7EFE9 & #DCE6E0 rim) */}
      <mesh position={[0, 0.05, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.2, 0.16, 5.4]} />
        <meshStandardMaterial color="#D7E2DC" roughness={0.85} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.04, 5.24]} />
        <meshStandardMaterial map={contourMap} roughness={0.92} metalness={0.01} />
      </mesh>

      {/* Subtle Elevated Relief Terrace Around Matale Hub */}
      <mesh position={[0.2, 0.155, -0.15]} receiveShadow castShadow>
        <cylinderGeometry args={[1.35, 1.55, 0.04, 36]} />
        <meshStandardMaterial color="#DCE8E0" roughness={0.88} />
      </mesh>
      <mesh position={[0.2, 0.18, -0.15]} receiveShadow castShadow>
        <cylinderGeometry args={[0.72, 0.85, 0.04, 32]} />
        <meshStandardMaterial color="#CFE0D5" roughness={0.88} />
      </mesh>

      {/* Central Architectural Forest Emerald Hub Pin (Matale & Wilgamuwa) */}
      <group position={[HUB_ORIGIN.x, HUB_ORIGIN.y + 0.02, HUB_ORIGIN.z]}>
        {/* Concrete Marker Plinth */}
        <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.24, 0.28, 0.04, 24]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
        </mesh>
        {/* Minimalist Stem & Emerald Beacon Head */}
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.055, 0.44, 16]} />
          <meshStandardMaterial color="#0F764A" roughness={0.35} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.52, 0]} castShadow>
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshStandardMaterial color="#10B981" roughness={0.28} metalness={0.1} />
        </mesh>
      </group>

      {/* Crisp Delivery Routes (Forest Emerald #0F764A & Harvest Gold #D97706) + Regional Pins */}
      {routeData.map((r, idx) => (
        <group key={r.name}>
          <mesh geometry={r.tubeGeom} castShadow>
            <meshStandardMaterial color={r.color} roughness={0.38} metalness={0.12} />
          </mesh>

          {/* Sleek Minimalist Regional Destination Pin */}
          <group position={[r.endVec.x, r.endVec.y, r.endVec.z]}>
            <mesh position={[0, 0.015, 0]} receiveShadow>
              <cylinderGeometry args={[0.14, 0.16, 0.03, 20]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.025, 0.035, 0.24, 12]} />
              <meshStandardMaterial color={r.color} roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.28, 0]} castShadow>
              <sphereGeometry args={[0.08, 16, 16]} />
              <meshStandardMaterial color={r.color} roughness={0.3} />
            </mesh>
          </group>

          {/* Smooth Route Vehicle Indicator Bead */}
          <mesh
            ref={(el) => {
              pulseMeshRefs.current[idx] = el;
            }}
            position={[HUB_ORIGIN.x, HUB_ORIGIN.y, HUB_ORIGIN.z]}
            castShadow
          >
            <sphereGeometry args={[0.068, 14, 14]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} metalness={0.15} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
