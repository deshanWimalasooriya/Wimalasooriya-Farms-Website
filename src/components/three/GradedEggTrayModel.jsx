import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import useOptionalGLTF from './useOptionalGLTF';

const EGG_PALETTE = ['#C68B59', '#BD8150', '#CE9463', '#C18554', '#B97C4B'];

function createEggGeometry() {
  const points = [];
  const steps = 28;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const theta = t * Math.PI;
    const r = Math.sin(theta) * (0.212 - 0.044 * Math.cos(theta));
    const y = -Math.cos(theta) * 0.285;
    points.push(new THREE.Vector2(Math.max(0, r), y));
  }
  return new THREE.LatheGeometry(points, 28);
}

export default function GradedEggTrayModel({
  zoomHighlight = false,
  reducedMotion = false,
}) {
  const customGltf = useOptionalGLTF('/models/egg-tray.glb');
  const heroEggRef = useRef(null);
  const heroShadowRef = useRef(null);
  const eggGeometry = useMemo(() => createEggGeometry(), []);

  // 6 x 5 = 30 natural graded brown eggs in recycled paper-pulp pockets
  const eggSlots = useMemo(() => {
    const slots = [];
    const cols = 6;
    const rows = 5;
    const spacingX = 0.44;
    const spacingZ = 0.44;
    const offsetX = ((cols - 1) * spacingX) / 2;
    const offsetZ = ((rows - 1) * spacingZ) / 2;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const index = r * cols + c;
        slots.push({
          key: `${r}-${c}`,
          x: c * spacingX - offsetX,
          z: r * spacingZ - offsetZ,
          color: EGG_PALETTE[index % EGG_PALETTE.length],
          isCenterSpot: r === 2 && c === 2,
        });
      }
    }
    return slots;
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion || !heroEggRef.current) return;
    const elapsed = state.clock.elapsedTime;
    const baseHover = zoomHighlight ? 1.02 : 0.94;
    const targetY = baseHover + Math.sin(elapsed * 2.0) * 0.05;
    heroEggRef.current.position.y = THREE.MathUtils.damp(
      heroEggRef.current.position.y,
      targetY,
      6,
      delta
    );
    heroEggRef.current.rotation.y += delta * 0.45;

    if (heroShadowRef.current) {
      const s = 1 - Math.sin(elapsed * 2.0) * 0.08;
      heroShadowRef.current.scale.set(s, s, 1);
    }
  });

  if (customGltf) {
    return <primitive object={customGltf} scale={1} position={[0, -0.25, 0]} />;
  }

  return (
    <group position={[0, -0.28, 0]}>
      {/* Bright Daylight Architectural Grading Table Surface */}
      <mesh position={[0, -0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[5.2, 0.12, 4.2]} />
        <meshStandardMaterial color="#F2EFE9" roughness={0.62} metalness={0.04} />
      </mesh>
      <mesh position={[0, -0.14, 0]} receiveShadow>
        <boxGeometry args={[5.3, 0.06, 4.3]} />
        <meshStandardMaterial color="#D8CEBE" roughness={0.75} metalness={0.05} />
      </mesh>

      {/* Realistic Molded Paper-Pulp 30-Egg Commercial Tray (#C7B8A1, roughness: 0.92) */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.86, 0.16, 2.42]} />
        <meshStandardMaterial color="#C7B8A1" roughness={0.92} metalness={0.01} />
      </mesh>

      {/* Tray Perimeter Lip */}
      <mesh position={[0, 0.18, 1.15]} castShadow receiveShadow>
        <boxGeometry args={[2.88, 0.08, 0.11]} />
        <meshStandardMaterial color="#CFC2AE" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.18, -1.15]} castShadow receiveShadow>
        <boxGeometry args={[2.88, 0.08, 0.11]} />
        <meshStandardMaterial color="#CFC2AE" roughness={0.92} />
      </mesh>
      <mesh position={[-1.385, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.11, 0.08, 2.4]} />
        <meshStandardMaterial color="#CFC2AE" roughness={0.92} />
      </mesh>
      <mesh position={[1.385, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.11, 0.08, 2.4]} />
        <meshStandardMaterial color="#CFC2AE" roughness={0.92} />
      </mesh>

      {/* Molded Rounded Pockets + 30 Natural Brown Eggs (#C68B59, roughness: 0.48) */}
      {eggSlots.map((slot) => (
        <group key={slot.key}>
          <mesh position={[slot.x, 0.2, slot.z]} receiveShadow>
            <cylinderGeometry args={[0.205, 0.145, 0.14, 18, 1, true]} />
            <meshStandardMaterial color="#B5A48B" roughness={0.94} side={THREE.DoubleSide} />
          </mesh>
          <mesh
            geometry={eggGeometry}
            position={[slot.x, 0.36, slot.z]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={slot.color} roughness={0.48} metalness={0.02} />
          </mesh>
        </group>
      ))}

      {/* Clean Elevated Hero Egg & Soft Natural Elevation Shadow (No Neon Rings) */}
      <mesh
        ref={heroShadowRef}
        position={[0, 0.65, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.28, 32]} />
        <meshBasicMaterial color="#0D2117" transparent opacity={0.14} />
      </mesh>

      <group ref={heroEggRef} position={[0, 0.94, 0]}>
        <mesh geometry={eggGeometry} scale={[1.35, 1.35, 1.35]} castShadow>
          <meshStandardMaterial color="#C88E5E" roughness={0.44} metalness={0.03} />
        </mesh>
      </group>
    </group>
  );
}
