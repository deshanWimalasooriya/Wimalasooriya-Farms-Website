import { useMemo } from 'react';
import * as THREE from 'three';
import useOptionalGLTF from './useOptionalGLTF';
import {
  getCorrugatedRoofTextures,
  getGravelRoadTexture,
  getMataleTerrainTexture,
  getShedVentMeshTexture,
  getSiloRibbedBumpTexture,
  getSolarPanelTexture,
} from './proceduralTextures';

const SHED_CONFIGS = [
  { pos: [-1.55, 0.08, 0.92], rotY: -0.18 },
  { pos: [0.22, 0.08, 0.25], rotY: -0.18 },
  { pos: [1.75, 0.08, -0.58], rotY: -0.18 },
];

const SILO_CONFIGS = [
  { pos: [-2.45, 0.08, -0.55], augerEnd: [-1.62, 0.34, 0.22] },
  { pos: [-1.25, 0.08, -1.05], augerEnd: [-0.25, 0.34, -0.22] },
];

const TREE_POSITIONS = [
  [-3.9, 0.28, -2.5, 1.05],
  [-3.1, 0.34, -3.1, 1.2],
  [-1.9, 0.4, -3.4, 1.1],
  [-0.5, 0.42, -3.5, 1.25],
  [0.9, 0.38, -3.3, 0.95],
  [2.3, 0.34, -3.0, 1.15],
  [3.4, 0.28, -2.3, 1.05],
  [-4.1, 0.22, -0.8, 0.92],
  [-3.8, 0.16, 1.1, 0.88],
  [3.6, 0.22, -0.6, 1.1],
  [3.4, 0.14, 1.4, 0.95],
  [-3.2, 0.12, 2.7, 0.9],
  [2.6, 0.12, 2.8, 1.0],
];

function createMataleHillTerrainGeometry() {
  const geom = new THREE.PlaneGeometry(11.5, 10.5, 52, 52);
  geom.rotateX(-Math.PI / 2);

  const posAttr = geom.attributes.position;
  for (let i = 0; i < posAttr.count; i += 1) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);

    // Flat central operational courtyard pad around sheds & gravel road
    const distFromCenterPad = Math.hypot(x * 0.72, (z - 0.15) * 0.82);
    let y = 0;

    if (z < -1.55) {
      const hillFactor = Math.min(1, (-1.55 - z) / 3.4);
      y += hillFactor * hillFactor * 0.85;
      y += Math.sin(x * 0.75 + 0.6) * 0.14 * hillFactor;
    }

    if (distFromCenterPad > 2.8) {
      const rim = Math.min(1, (distFromCenterPad - 2.8) / 2.6);
      y += (Math.sin(x * 0.6 + z * 0.5) * 0.08 + 0.08) * rim;
    }

    posAttr.setY(i, y);
  }
  geom.computeVertexNormals();
  return geom;
}

function RealisticPoultryShed({ position, rotY }) {
  const roofTextures = useMemo(() => getCorrugatedRoofTextures(), []);
  const solarMap = useMemo(() => getSolarPanelTexture(), []);
  const ventMap = useMemo(() => getShedVentMeshTexture(), []);

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Concrete Foundation Slab (#B9BDB8) */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.02, 0.09, 1.04]} />
        <meshStandardMaterial color="#B9BDB8" roughness={0.88} metalness={0.04} />
      </mesh>

      {/* Lower Painted Masonry Wall (#EFECE6) */}
      <mesh position={[0, 0.19, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.88, 0.22, 0.9]} />
        <meshStandardMaterial color="#EFECE6" roughness={0.78} metalness={0.02} />
      </mesh>

      {/* Upper Wire-Mesh Ventilation Band (#3B423E) */}
      <mesh position={[0, 0.37, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.86, 0.15, 0.88]} />
        <meshStandardMaterial map={ventMap} color="#3B423E" roughness={0.75} metalness={0.25} />
      </mesh>

      {/* Gable End Triangles / Upper Masonry */}
      <mesh position={[0.935, 0.32, 0]} castShadow>
        <boxGeometry args={[0.03, 0.36, 0.88]} />
        <meshStandardMaterial color="#EFECE6" roughness={0.8} />
      </mesh>
      <mesh position={[-0.935, 0.32, 0]} castShadow>
        <boxGeometry args={[0.03, 0.36, 0.88]} />
        <meshStandardMaterial color="#EFECE6" roughness={0.8} />
      </mesh>

      {/* End Biosecure Entry Door */}
      <mesh position={[0.955, 0.21, 0]}>
        <boxGeometry args={[0.015, 0.26, 0.26]} />
        <meshStandardMaterial color="#59635E" roughness={0.65} metalness={0.2} />
      </mesh>

      {/* Corrugated Zinc/Aluminum Pitched Roof Panels with Overhangs */}
      <mesh position={[0, 0.54, 0.27]} rotation={[0.31, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.032, 0.62]} />
        <meshStandardMaterial
          map={roofTextures.map}
          bumpMap={roofTextures.bumpMap}
          bumpScale={0.018}
          color="#E2E6E4"
          metalness={0.35}
          roughness={0.45}
        />
      </mesh>
      <mesh position={[0, 0.54, -0.27]} rotation={[-0.31, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.032, 0.62]} />
        <meshStandardMaterial
          map={roofTextures.map}
          bumpMap={roofTextures.bumpMap}
          bumpScale={0.018}
          color="#DDE2DF"
          metalness={0.35}
          roughness={0.45}
        />
      </mesh>

      {/* Raised Ridge Cap Vent */}
      <mesh position={[0, 0.645, 0]} castShadow>
        <boxGeometry args={[2.12, 0.055, 0.11]} />
        <meshStandardMaterial color="#CED5D2" metalness={0.42} roughness={0.42} />
      </mesh>

      {/* Photovoltaic Solar Panel Arrays on Raised Angled Steel Racks */}
      {[-0.58, 0, 0.58].map((xOff, idx) => (
        <group key={idx} position={[xOff, 0.58, 0.26]} rotation={[0.31, 0, 0]}>
          {/* Steel Rack Standoff Struts */}
          <mesh position={[-0.14, -0.012, 0]}>
            <boxGeometry args={[0.025, 0.035, 0.34]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0.14, -0.012, 0]}>
            <boxGeometry args={[0.025, 0.035, 0.34]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.7} roughness={0.35} />
          </mesh>
          {/* Aluminum Perimeter Frame */}
          <mesh position={[0, 0.012, 0]} castShadow>
            <boxGeometry args={[0.48, 0.018, 0.42]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.72} roughness={0.28} />
          </mesh>
          {/* Photovoltaic Cell Grid Glass */}
          <mesh position={[0, 0.022, 0]}>
            <boxGeometry args={[0.44, 0.008, 0.38]} />
            <meshPhysicalMaterial
              map={solarMap}
              metalness={0.6}
              roughness={0.18}
              clearcoat={0.55}
              clearcoatRoughness={0.12}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GalvanizedFeedSilo({ position, augerEnd }) {
  const ribbedBump = useMemo(() => getSiloRibbedBumpTexture(), []);

  const augerSpec = useMemo(() => {
    const start = new THREE.Vector3(position[0], position[1] + 0.34, position[2]);
    const end = new THREE.Vector3(...augerEnd);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const length = start.distanceTo(end);
    const dir = end.clone().sub(start).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    return { mid, length, quat };
  }, [position, augerEnd]);

  return (
    <group>
      <group position={position}>
        {/* Square Concrete Pad Base (#B9BDB8) */}
        <mesh position={[0, 0.035, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.74, 0.07, 0.74]} />
          <meshStandardMaterial color="#B9BDB8" roughness={0.88} metalness={0.04} />
        </mesh>

        {/* 4 Angled Steel Support Legs */}
        {[
          [0.2, 0.2],
          [-0.2, 0.2],
          [-0.2, -0.2],
          [0.2, -0.2],
        ].map(([lx, lz], i) => (
          <mesh
            key={i}
            position={[lx, 0.26, lz]}
            rotation={[lz * 0.25, 0, -lx * 0.25]}
            castShadow
          >
            <cylinderGeometry args={[0.022, 0.028, 0.42, 8]} />
            <meshStandardMaterial color="#8A9499" metalness={0.75} roughness={0.35} />
          </mesh>
        ))}

        {/* Lower Conical Discharge Hopper */}
        <mesh position={[0, 0.46, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <coneGeometry args={[0.31, 0.34, 24]} />
          <meshStandardMaterial color="#B8C0C4" metalness={0.72} roughness={0.32} />
        </mesh>

        {/* Ribbed Galvanized Cylindrical Body */}
        <mesh position={[0, 0.94, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.31, 0.31, 0.62, 24]} />
          <meshStandardMaterial
            color="#B8C0C4"
            bumpMap={ribbedBump}
            bumpScale={0.015}
            metalness={0.72}
            roughness={0.32}
          />
        </mesh>

        {/* Top Conical Roof + Vent Cap */}
        <mesh position={[0, 1.37, 0]} castShadow>
          <coneGeometry args={[0.33, 0.24, 24]} />
          <meshStandardMaterial color="#CFD6D9" metalness={0.72} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.51, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.075, 0.06, 12]} />
          <meshStandardMaterial color="#9BA5AA" metalness={0.75} roughness={0.3} />
        </mesh>
      </group>

      {/* Thin Galvanized Feed-Auger Pipe Physically Connecting Silo to Shed */}
      <mesh
        position={[augerSpec.mid.x, augerSpec.mid.y, augerSpec.mid.z]}
        quaternion={augerSpec.quat}
        castShadow
      >
        <cylinderGeometry args={[0.026, 0.026, augerSpec.length, 10]} />
        <meshStandardMaterial color="#A8B1B5" metalness={0.78} roughness={0.28} />
      </mesh>
    </group>
  );
}

function TropicalTree({ x, y, z, scale = 1 }) {
  return (
    <group position={[x, y, z]} scale={scale}>
      {/* Natural Trunk (#5C4634) */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.065, 0.44, 7]} />
        <meshStandardMaterial color="#5C4634" roughness={0.92} />
      </mesh>
      {/* Layered Organic Tropical Canopy (#2D5233 & #3F6B41) */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.28, 1]} />
        <meshStandardMaterial color="#2D5233" roughness={0.86} />
      </mesh>
      <mesh position={[0.12, 0.68, 0.06]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color="#3F6B41" roughness={0.85} />
      </mesh>
      <mesh position={[-0.1, 0.64, -0.08]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.18, 1]} />
        <meshStandardMaterial color="#355E39" roughness={0.86} />
      </mesh>
    </group>
  );
}

export default function SolarPoultryHubModel() {
  const customGltf = useOptionalGLTF('/models/poultry-hub.glb');
  const terrainGeom = useMemo(() => createMataleHillTerrainGeometry(), []);
  const terrainMap = useMemo(() => getMataleTerrainTexture(), []);
  const gravelMap = useMemo(() => getGravelRoadTexture(), []);

  if (customGltf) {
    return <primitive object={customGltf} scale={1} position={[0, -0.25, 0]} />;
  }

  return (
    <group position={[0, -0.4, 0]}>
      {/* Sculpted Matale Countryside Terrain */}
      <mesh geometry={terrainGeom} receiveShadow>
        <meshStandardMaterial map={terrainMap} roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Compacted Gravel Access Road Connecting the Sheds (#C4BCB0) */}
      <mesh position={[0.18, 0.02, 1.82]} rotation={[-Math.PI / 2, 0, 0.18]} receiveShadow>
        <planeGeometry args={[5.4, 0.68]} />
        <meshStandardMaterial map={gravelMap} color="#C4BCB0" roughness={0.94} metalness={0.02} />
      </mesh>
      <mesh position={[-1.95, 0.02, 0.62]} rotation={[-Math.PI / 2, 0, -1.25]} receiveShadow>
        <planeGeometry args={[2.1, 0.56]} />
        <meshStandardMaterial map={gravelMap} color="#C4BCB0" roughness={0.94} metalness={0.02} />
      </mesh>

      {/* 3 Realistic Solar-Powered Commercial Poultry Sheds */}
      {SHED_CONFIGS.map((shed, idx) => (
        <RealisticPoultryShed key={idx} position={shed.pos} rotY={shed.rotY} />
      ))}

      {/* 2 Realistic Galvanized Feed Silos with Augers */}
      {SILO_CONFIGS.map((silo, idx) => (
        <GalvanizedFeedSilo key={idx} position={silo.pos} augerEnd={silo.augerEnd} />
      ))}

      {/* Perimeter Tropical Hillside Foliage */}
      {TREE_POSITIONS.map(([tx, ty, tz, s], idx) => (
        <TropicalTree key={idx} x={tx} y={ty} z={tz} scale={s} />
      ))}
    </group>
  );
}
