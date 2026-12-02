import React from 'react';
import { ConvexHullCollider, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { PALETTE } from '../../../constants/artDirection';
import { placeMat, PLACE_COLORS } from './placeVoxelHelpers';

const WALK = { stationWalk: true };
const MESH_Y_OFFSET = -0.24;
const FLOOR_Y = 0.1;
const colliderY = (localY) => localY + MESH_Y_OFFSET;

const ghostProps = (isGhost, opacity = 1) => ({
  transparent: isGhost,
  opacity: isGhost ? 0.62 : opacity,
});

const interactionProps = (handlers) => ({
  onPointerMove: handlers.onPointerMove,
  onPointerOut: handlers.onPointerOut,
  onPointerDown: handlers.onPointerDown,
  onClick: handlers.onClick,
  onDoubleClick: handlers.onDoubleClick,
});

const WalkFloor = ({ args, position, isGhost, castShadow, color = PLACE_COLORS.walkWarm }) => (
  <mesh position={position} receiveShadow={castShadow} userData={WALK}>
    <boxGeometry args={args} />
    <meshStandardMaterial {...placeMat(color)} {...ghostProps(isGhost)} />
  </mesh>
);

const RoadSurface = ({ args, position, rotation = [0, 0, 0], isGhost, castShadow }) => (
  <mesh position={position} rotation={rotation} receiveShadow={castShadow}>
    <boxGeometry args={args} />
    <meshStandardMaterial
      color="#4a4a4a"
      roughness={0.92}
      metalness={0.05}
      polygonOffset
      polygonOffsetFactor={2}
      polygonOffsetUnits={2}
      {...ghostProps(isGhost)}
    />
  </mesh>
);

const WallCollider = ({ args, position }) => (
  <CuboidCollider args={args} position={position} />
);

const PLAZA_ENTRY_STEPS = 3;
const PLAZA_FLOOR_HALF_X = 4.75;
const PLAZA_FLOOR_TOP = FLOOR_Y + 0.05;
const PLAZA_SIDE_Z0 = -2.8;
const PLAZA_SIDE_Z1 = 3.1;
const PLAZA_ISLAND_LOCAL_Y = -0.1;
const PLAZA_SIDE_RUN = 1.6;

const buildPlazaSideRampGeometry = () => {
  const shape = new THREE.Shape();
  const top = PLAZA_FLOOR_TOP + 0.01;
  const low = PLAZA_ISLAND_LOCAL_Y;
  shape.moveTo(0.02, top);
  shape.lineTo(PLAZA_SIDE_RUN, low);
  shape.lineTo(PLAZA_SIDE_RUN, low - 0.08);
  shape.lineTo(0.02, top - 0.14);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: PLAZA_SIDE_Z1 - PLAZA_SIDE_Z0,
    bevelEnabled: false,
  });
  geo.translate(0, 0, PLAZA_SIDE_Z0);
  geo.computeVertexNormals();
  return geo;
};

const PLAZA_SIDE_RAMP_GEO = buildPlazaSideRampGeometry();

const PLAZA_WALK_HALF_X = 4.55;

const buildPlazaSideHull = (side, sx, sy, sz) => {
  const z0 = (PLAZA_SIDE_Z0 - 0.45) * sz;
  const z1 = (PLAZA_SIDE_Z1 + 0.35) * sz;
  const yTop = (PLAZA_FLOOR_TOP + MESH_Y_OFFSET) * sy;
  const yLow = (PLAZA_ISLAND_LOCAL_Y + MESH_Y_OFFSET) * sy;
  const yBot = yLow - 0.22 * sy;
  const xIn = 4.05 * sx;
  const xKnee = PLAZA_FLOOR_HALF_X * sx;
  const xOut = (PLAZA_FLOOR_HALF_X + PLAZA_SIDE_RUN + 0.08) * sx;
  const s = (x) => side * x;
  const points = [z0, z1].flatMap((z) => [
    s(xIn), yTop, z,
    s(xKnee), yTop, z,
    s(xOut), yLow, z,
    s(xIn), yBot, z,
    s(xOut), yBot, z,
  ]);
  return new Float32Array(points);
};

const buildPlazaSideColliders = (sx, sy, sz) => (
  [-1, 1].map((side) => (
    <ConvexHullCollider
      key={`plaza-side-ramp-${side}`}
      args={[buildPlazaSideHull(side, sx, sy, sz)]}
      friction={1.1}
      restitution={0}
    />
  ))
);

const SideRamp = ({ side, isGhost, castShadow }) => (
  <mesh
    geometry={PLAZA_SIDE_RAMP_GEO}
    position={[side * PLAZA_FLOOR_HALF_X, 0, 0]}
    scale={[side, 1, 1]}
    receiveShadow={castShadow}
    userData={WALK}
  >
    <meshStandardMaterial
      color={PLACE_COLORS.plaster}
      roughness={0.86}
      side={THREE.DoubleSide}
      polygonOffset
      polygonOffsetFactor={-1}
      polygonOffsetUnits={-1}
      {...ghostProps(isGhost)}
    />
  </mesh>
);

const buildPlazaEntryMeshes = (isGhost, castShadow) => (
  Array.from({ length: PLAZA_ENTRY_STEPS }, (_, i) => (
    <mesh
      key={`plaza-entry-${i}`}
      position={[0, 0.03 + 0.05 * (i + 0.5), -3.35 + 0.28 * i]}
      receiveShadow={castShadow}
      userData={WALK}
    >
      <boxGeometry args={[4.2, 0.05, 0.28]} />
      <meshStandardMaterial color="#bdbdbd" roughness={0.82} {...ghostProps(isGhost)} />
    </mesh>
  ))
);

const buildPlazaEntryColliders = (sx, sy, sz) => (
  Array.from({ length: PLAZA_ENTRY_STEPS }, (_, i) => (
    <CuboidCollider
      key={`plaza-entry-col-${i}`}
      args={[2.05 * sx, 0.025, 0.12 * sz]}
      position={[0, colliderY(0.03 + 0.05 * (i + 0.5)) * sy, (-3.35 + 0.28 * i) * sz]}
    />
  ))
);

const STATION_Z = -4.55;
const ROAD_Z = 4.15;
const TILE = '#c5ced6';
const TILE_DARK = '#9aa7b2';

const ParkedCycle = ({ position, rotation = 0, color = '#f9a825', isGhost, castShadow }) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[-0.18, 0.18, 0]} castShadow={castShadow}>
      <torusGeometry args={[0.16, 0.025, 6, 10]} />
      <meshStandardMaterial color="#37474f" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.2, 0.18, 0]} castShadow={castShadow}>
      <torusGeometry args={[0.16, 0.025, 6, 10]} />
      <meshStandardMaterial color="#37474f" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.02, 0.32, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.46, 0.05, 0.06]} />
      <meshStandardMaterial color={color} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.16, 0.48, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.04, 0.28, 0.04]} />
      <meshStandardMaterial color="#455a64" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const ParkedScooter = ({ position, rotation = 0, isGhost, castShadow }) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[-0.16, 0.16, 0]} castShadow={castShadow}>
      <cylinderGeometry args={[0.14, 0.14, 0.08, 10]} />
      <meshStandardMaterial color="#212121" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.22, 0.16, 0]} castShadow={castShadow}>
      <cylinderGeometry args={[0.14, 0.14, 0.08, 10]} />
      <meshStandardMaterial color="#212121" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.04, 0.32, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.62, 0.16, 0.22]} />
      <meshStandardMaterial color="#37474f" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.18, 0.5, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.16, 0.22, 0.12]} />
      <meshStandardMaterial color="#263238" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const PlazaTree = ({ position, isGhost, castShadow }) => (
  <group position={position}>
    <mesh position={[0, FLOOR_Y + 0.7, 0]} castShadow={castShadow}>
      <cylinderGeometry args={[0.08, 0.11, 1.15, 8]} />
      <meshStandardMaterial color="#5d4037" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, FLOOR_Y + 1.45, 0]} castShadow={castShadow}>
      <sphereGeometry args={[0.55, 10, 8]} />
      <meshStandardMaterial color="#2e7d32" roughness={0.85} {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderStation = ({ isGhost, castShadow, signIntensity }) => (
  <group position={[0, FLOOR_Y, STATION_Z]}>
    <mesh position={[0, 1.15, 0]} castShadow={castShadow} receiveShadow={castShadow}>
      <boxGeometry args={[9.2, 2.3, 1.45]} />
      <meshStandardMaterial color="#f7f7f5" roughness={0.72} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 2.38, 0]} castShadow={castShadow}>
      <boxGeometry args={[9.5, 0.16, 1.7]} />
      <meshStandardMaterial color="#eceff1" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 1.85, 0.74]} castShadow={castShadow}>
      <boxGeometry args={[4.6, 0.42, 0.06]} />
      <meshStandardMaterial color="#1565c0" emissive="#42a5f5" emissiveIntensity={signIntensity} {...ghostProps(isGhost)} />
    </mesh>
    {[-3.2, -1.6, 1.6, 3.2].map((x) => (
      <mesh key={`station-window-${x}`} position={[x, 1.15, 0.74]}>
        <boxGeometry args={[0.7, 0.85, 0.04]} />
        <meshStandardMaterial color="#90a4ae" metalness={0.2} roughness={0.3} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {[-0.7, 0.7].map((x) => (
      <mesh key={`station-door-${x}`} position={[x, 0.7, 0.74]}>
        <boxGeometry args={[0.7, 1.25, 0.05]} />
        <meshStandardMaterial color="#37474f" {...ghostProps(isGhost)} />
      </mesh>
    ))}
  </group>
);

const renderSideBuilding = ({ isGhost, castShadow }) => (
  <group position={[3.85, FLOOR_Y, 0.15]}>
    <mesh position={[0, 1.35, 0]} castShadow={castShadow} receiveShadow={castShadow}>
      <boxGeometry args={[1.55, 2.7, 3.6]} />
      <meshStandardMaterial color="#fafafa" roughness={0.7} {...ghostProps(isGhost)} />
    </mesh>
    {[-1.05, 0, 1.05].map((z) => (
      <mesh key={`side-window-${z}`} position={[-0.8, 1.35, z]}>
        <boxGeometry args={[0.06, 1.5, 0.85]} />
        <meshStandardMaterial color="#1b5e20" {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {[-1.05, 0, 1.05].map((z) => (
      <mesh key={`side-glass-${z}`} position={[-0.78, 1.35, z]}>
        <boxGeometry args={[0.03, 1.2, 0.62]} />
        <meshStandardMaterial color="#b3e5fc" metalness={0.35} roughness={0.15} {...ghostProps(isGhost, 0.9)} />
      </mesh>
    ))}
    {[-0.35, 0.35].map((z) => (
      <mesh key={`rack-${z}`} position={[-1.15, 0.28, z]} castShadow={castShadow}>
        <boxGeometry args={[0.08, 0.5, 0.55]} />
        <meshStandardMaterial color="#78909c" metalness={0.35} {...ghostProps(isGhost)} />
      </mesh>
    ))}
  </group>
);

const renderBusTerminal = ({ isGhost, castShadow }) => (
  <group position={[-3.45, FLOOR_Y, 1.45]}>
    <mesh position={[0, 0.02, 0.15]} receiveShadow={castShadow}>
      <boxGeometry args={[1.9, 0.03, 1.35]} />
      <meshStandardMaterial color="#fdd835" {...ghostProps(isGhost)} />
    </mesh>
    {[[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.55], [0.8, 0.55]].map(([x, z]) => (
      <mesh key={`stop-post-${x}-${z}`} position={[x, 1.05, z]} castShadow={castShadow}>
        <boxGeometry args={[0.07, 2.05, 0.07]} />
        <meshStandardMaterial color="#546e7a" {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <mesh position={[0, 1.05, -0.4]}>
      <boxGeometry args={[1.5, 1.35, 0.04]} />
      <meshStandardMaterial color="#e3f2fd" metalness={0.15} roughness={0.2} transparent opacity={isGhost ? 0.35 : 0.55} />
    </mesh>
    <mesh position={[0, 2.12, 0.2]} castShadow={castShadow}>
      <boxGeometry args={[2.15, 0.08, 1.7]} />
      <meshStandardMaterial color="#cfd8dc" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 0.32, 0.15]} castShadow={castShadow}>
      <boxGeometry args={[1.15, 0.08, 0.4]} />
      <meshStandardMaterial color="#6d4c41" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 0.48, -0.05]} castShadow={castShadow}>
      <boxGeometry args={[1.15, 0.28, 0.06]} />
      <meshStandardMaterial color="#5d4037" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[1.15, 1.15, 0.7]} castShadow={castShadow}>
      <boxGeometry args={[0.06, 2.2, 0.06]} />
      <meshStandardMaterial color="#455a64" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[1.15, 2.15, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.28, 0.28, 0.06, 16]} />
      <meshStandardMaterial color="#1565c0" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[1.15, 2.15, 0.76]}>
      <boxGeometry args={[0.28, 0.12, 0.03]} />
      <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderBus = ({ isGhost, castShadow }) => (
  <group position={[-2.7, 0.15, ROAD_Z]}>
    <mesh position={[0, 0.58, 0]} castShadow={castShadow}>
      <boxGeometry args={[2.7, 0.82, 0.9]} />
      <meshStandardMaterial color="#2e7d32" roughness={0.5} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[1.22, 0.62, 0]}>
      <boxGeometry args={[0.28, 0.55, 0.78]} />
      <meshStandardMaterial color="#e3f2fd" metalness={0.25} roughness={0.15} {...ghostProps(isGhost)} />
    </mesh>
    {[-0.7, -0.15, 0.4].map((x) => (
      <mesh key={`bus-window-${x}`} position={[x, 0.72, 0.46]}>
        <boxGeometry args={[0.38, 0.28, 0.03]} />
        <meshStandardMaterial color="#e3f2fd" metalness={0.2} roughness={0.15} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {[-0.85, 0.85].flatMap((x) => [-0.4, 0.4].map((z) => (
      <mesh key={`bus-wheel-${x}-${z}`} position={[x, 0.16, z]} rotation={[Math.PI / 2, 0, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 10]} />
        <meshStandardMaterial color="#212121" {...ghostProps(isGhost)} />
      </mesh>
    )))}
  </group>
);

const renderRoad = ({ isGhost, castShadow }) => (
  <group>
    <RoadSurface
      position={[0, 0.11, ROAD_Z]}
      args={[10.2, 0.08, 2.5]}
      isGhost={isGhost}
      castShadow={castShadow}
    />
    {[-2.2, 0, 2.2].map((x) => (
      <mesh key={`lane-${x}`} position={[x, 0.155, ROAD_Z]}>
        <boxGeometry args={[0.7, 0.012, 0.08]} />
        <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
      </mesh>
    ))}
  </group>
);

const getPlazaSolidColliders = (sx, sy, sz) => (
  <>
    <WallCollider args={[4.6 * sx, 1.15 * sy, 0.72 * sz]} position={[0, colliderY(FLOOR_Y + 1.15) * sy, STATION_Z * sz]} />
    <WallCollider args={[0.78 * sx, 1.35 * sy, 1.8 * sz]} position={[3.85 * sx, colliderY(FLOOR_Y + 1.35) * sy, 0.15 * sz]} />
    <WallCollider args={[1.35 * sx, 0.42 * sy, 0.45 * sz]} position={[-2.7 * sx, colliderY(0.58) * sy, ROAD_Z * sz]} />
    <WallCollider args={[0.95 * sx, 1.05 * sy, 0.7 * sz]} position={[-3.45 * sx, colliderY(FLOOR_Y + 1.05) * sy, 1.45 * sz]} />
    <WallCollider args={[0.28 * sx, 0.28 * sy, 0.18 * sz]} position={[-0.15 * sx, colliderY(0.32) * sy, 0.35 * sz]} />
    <WallCollider args={[0.28 * sx, 0.28 * sy, 0.18 * sz]} position={[0.45 * sx, colliderY(0.32) * sy, 0.85 * sz]} />
  </>
);

/**
 * 潮見駅前。-Z が駅、中央が広場、+Z が道。
 * 床の上面はローカル Y=0.15 のまま。歩行と設置は薄い床の当たり判定に乗せる。
 */
export const renderPlazaLayout = ({
  isGhost, meshPosition, meshRotation, handlers, castShadow, isBuilding, nightFactor,
}) => {
  const signIntensity = isGhost ? 0.25 : (0.55 + nightFactor * 0.8);

  return (
    <group position={meshPosition} rotation={meshRotation} {...interactionProps(handlers)}>
      {buildPlazaEntryMeshes(isGhost, castShadow)}
      {renderStation({ isGhost, castShadow, signIntensity })}

      <WalkFloor args={[9.5, 0.1, 5.2]} position={[0, FLOOR_Y, -0.2]} isGhost={isGhost} castShadow={castShadow} color={TILE} />
      <SideRamp side={1} isGhost={isGhost} castShadow={castShadow} />
      <SideRamp side={-1} isGhost={isGhost} castShadow={castShadow} />
      {[-1.6, 0, 1.6].map((z) => (
        <mesh key={`tile-joint-${z}`} position={[0, 0.151, z]} receiveShadow={castShadow}>
          <boxGeometry args={[8.6, 0.008, 0.04]} />
          <meshStandardMaterial color={TILE_DARK} {...ghostProps(isGhost)} />
        </mesh>
      ))}
      <mesh position={[-1.15, 0.156, 0.15]} receiveShadow={castShadow}>
        <boxGeometry args={[0.62, 0.02, 3.5]} />
        <meshStandardMaterial color="#fdd835" roughness={0.65} {...ghostProps(isGhost)} />
      </mesh>
      <mesh position={[-1.55, 0.158, -1.35]}>
        <boxGeometry args={[0.42, 0.012, 0.42]} />
        <meshStandardMaterial color="#1565c0" {...ghostProps(isGhost)} />
      </mesh>

      <ParkedCycle position={[-0.85, FLOOR_Y, -0.15]} rotation={0.4} color="#f9a825" isGhost={isGhost} castShadow={castShadow} />
      <ParkedCycle position={[-0.35, FLOOR_Y, 0.45]} rotation={-0.2} color="#37474f" isGhost={isGhost} castShadow={castShadow} />
      <ParkedScooter position={[0.35, FLOOR_Y, 0.95]} rotation={0.7} isGhost={isGhost} castShadow={castShadow} />

      <PlazaTree position={[1.35, 0, -1.15]} isGhost={isGhost} castShadow={castShadow} />
      <PlazaTree position={[2.15, 0, 0.35]} isGhost={isGhost} castShadow={castShadow} />
      {renderSideBuilding({ isGhost, castShadow })}
      <mesh position={[3.15, FLOOR_Y + 0.22, 1.7]} castShadow={castShadow}>
        <coneGeometry args={[0.16, 0.42, 8]} />
        <meshStandardMaterial color="#ef6c00" {...ghostProps(isGhost)} />
      </mesh>

      {renderBusTerminal({ isGhost, castShadow })}
      <WalkFloor args={[9.5, 0.04, 0.56]} position={[0, 0.13, 2.69]} isGhost={isGhost} castShadow={castShadow} color={TILE} />
      {renderRoad({ isGhost, castShadow })}
      {renderBus({ isGhost, castShadow })}

      {!isGhost && !isBuilding && (
        <>
          <pointLight position={[0, 3.2, -4.2]} distance={12} intensity={0.35 + nightFactor * 0.7} color="#FFF8E1" />
          <pointLight position={[0, 2.2, 0.4]} distance={10} intensity={0.28 + nightFactor * 0.45} color={PALETTE.lampEmissive} />
        </>
      )}
    </group>
  );
};

export const PLAZA_SHAPE_IDS = ['plaza_layout'];

export const isPlazaShape = (shape) => PLAZA_SHAPE_IDS.includes(shape);

export const getPlazaMeshPosition = (shape) => (
  PLAZA_SHAPE_IDS.includes(shape) ? [0, -0.24, 0] : [0, 0, 0]
);

export const getPlazaWalkColliders = (shape, sx, sy, sz) => {
  if (shape === 'plaza_layout') {
    return (
      <>
        {buildPlazaEntryColliders(sx, sy, sz)}
        {buildPlazaSideColliders(sx, sy, sz)}
        <CuboidCollider args={[PLAZA_WALK_HALF_X * sx, 0.04, 2.55 * sz]} position={[0, colliderY(FLOOR_Y) * sy - 0.015 * sy, -0.2 * sz]} />
        <CuboidCollider args={[PLAZA_WALK_HALF_X * sx, 0.02, 0.26 * sz]} position={[0, colliderY(0.13) * sy - 0.02 * sy, 2.69 * sz]} />
        <CuboidCollider args={[5.1 * sx, 0.04, 1.25 * sz]} position={[0, colliderY(FLOOR_Y) * sy - 0.015 * sy, ROAD_Z * sz]} />
        {getPlazaSolidColliders(sx, sy, sz)}
      </>
    );
  }
  return null;
};

export const getPlazaCollider = (shape, sx, sy, sz) => getPlazaWalkColliders(shape, sx, sy, sz);
