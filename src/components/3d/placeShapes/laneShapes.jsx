import React from 'react';
import { CuboidCollider } from '@react-three/rapier';

const WALK = { stationWalk: true };
const MESH_Y_OFFSET = -0.24;
const ROAD_Y = 0.06;
const ROAD_H = 0.06;
const colliderY = (localY) => localY + MESH_Y_OFFSET;

const ASPHALT = '#3c424b';
const HOUSE = '#6a5b52';
const BRICK = '#7a564c';
const POLE = '#4a5158';

const STEM = { x: 0, z: 2.55, w: 3.4, d: 4.6 };
const FORK = { x: 0, z: 0.1, w: 3.8, d: 1.35 };
const LEFT_BRANCH = { x: -1.15, z: -1.7, yaw: 0.38, w: 2.3, d: 4.2 };
const RIGHT_BRANCH = { x: 1.15, z: -1.7, yaw: -0.38, w: 2.3, d: 4.2 };

const HOUSES = [
  { id: 'left-near', x: -3.4, z: 2.45, w: 1.05, d: 2.2, h: 2.5, color: HOUSE, shutter: true, lit: true },
  { id: 'right-near', x: 3.4, z: 2.15, w: 1.05, d: 2.3, h: 2.3, color: BRICK, garage: true },
  { id: 'left-far', x: -3.35, z: -2.15, w: 0.9, d: 1.6, h: 2.65, color: '#574e48' },
  { id: 'right-far', x: 3.35, z: -2.45, w: 0.85, d: 1.5, h: 2.1, color: '#655c56', lit: true },
];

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

const Road = ({ x, z, w, d, yaw = 0, isGhost, castShadow }) => (
  <mesh position={[x, ROAD_Y, z]} rotation={[0, yaw, 0]} receiveShadow={castShadow} userData={WALK}>
    <boxGeometry args={[w, ROAD_H, d]} />
    <meshStandardMaterial color={ASPHALT} roughness={0.96} {...ghostProps(isGhost)} />
  </mesh>
);

const House = ({ house, isGhost, castShadow }) => {
  const face = house.x < 0 ? 1 : -1;
  const faceX = house.x + face * (house.w / 2 + 0.02);
  return (
    <group>
      <mesh position={[house.x, 0.09 + house.h / 2, house.z]} castShadow={castShadow} receiveShadow={castShadow}>
        <boxGeometry args={[house.w, house.h, house.d]} />
        <meshStandardMaterial color={house.color} roughness={0.9} {...ghostProps(isGhost)} />
      </mesh>
      <mesh position={[house.x, 0.09 + house.h + 0.04, house.z]}>
        <boxGeometry args={[house.w + 0.12, 0.08, house.d + 0.08]} />
        <meshStandardMaterial color="#3e3a38" roughness={0.92} {...ghostProps(isGhost)} />
      </mesh>
      <mesh position={[faceX, 1.35, house.z - 0.25]}>
        <boxGeometry args={[0.04, 0.42, 0.36]} />
        <meshStandardMaterial
          color={house.lit ? '#ffcc80' : '#1c1e24'}
          emissive={house.lit ? '#ffb74d' : '#000000'}
          emissiveIntensity={house.lit ? 0.35 : 0}
          {...ghostProps(isGhost)}
        />
      </mesh>
      <mesh position={[faceX, 1.35, house.z + 0.35]}>
        <boxGeometry args={[0.04, 0.38, 0.32]} />
        <meshStandardMaterial color="#1c1e24" {...ghostProps(isGhost)} />
      </mesh>
      {house.shutter && (
        <mesh position={[faceX, 0.85, house.z + 0.15]}>
          <boxGeometry args={[0.05, 1.35, 0.7]} />
          <meshStandardMaterial color="#4e4a46" {...ghostProps(isGhost)} />
        </mesh>
      )}
      {house.garage && (
        <mesh position={[faceX, 0.7, house.z + 0.15]}>
          <boxGeometry args={[0.05, 1.15, 1.35]} />
          <meshStandardMaterial color="#2a2c30" {...ghostProps(isGhost)} />
        </mesh>
      )}
    </group>
  );
};

const Bike = ({ position, isGhost }) => (
  <group position={position}>
    <mesh position={[-0.16, 0.18, 0]}>
      <boxGeometry args={[0.04, 0.32, 0.32]} />
      <meshStandardMaterial color="#263238" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.16, 0.18, 0]}>
      <boxGeometry args={[0.04, 0.32, 0.32]} />
      <meshStandardMaterial color="#263238" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 0.28, 0]} rotation={[0, 0, 0.4]}>
      <boxGeometry args={[0.38, 0.04, 0.04]} />
      <meshStandardMaterial color="#546e7a" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const POLE_BASE_Y = 0.09;
const ARM_Y = 3.15;

const UtilityPole = ({ x, z, isGhost, castShadow }) => (
  <group position={[x, POLE_BASE_Y, z]}>
    <mesh position={[0, 1.7, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.1, 3.4, 0.1]} />
      <meshStandardMaterial color={POLE} roughness={0.8} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, ARM_Y, 0]}>
      <boxGeometry args={[0.7, 0.06, 0.06]} />
      <meshStandardMaterial color={POLE} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.16, 2.55, 0]}>
      <boxGeometry args={[0.28, 0.22, 0.18]} />
      <meshStandardMaterial color="#5d6368" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const POLES = [
  { x: 2.15, z: 3.55 },
  { x: 2.05, z: -0.55 },
];

const wireSpan = (from, to, sag) => {
  const mid = [
    (from[0] + to[0]) / 2,
    (from[1] + to[1]) / 2 - sag,
    (from[2] + to[2]) / 2,
  ];
  return [[from, mid], [mid, to]].map(([p, q]) => {
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const dz = q[2] - p[2];
    const horiz = Math.hypot(dx, dz) || 0.001;
    return {
      position: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      yaw: Math.atan2(dx, dz),
      pitch: Math.atan2(-dy, horiz),
      length: Math.hypot(dx, dy, dz),
    };
  });
};

const PowerLines = ({ isGhost }) => {
  const [near, far] = POLES;
  const armY = POLE_BASE_Y + ARM_Y;
  const spans = [-0.26, 0.26].map((xOff) => wireSpan(
    [near.x + xOff, armY, near.z],
    [far.x + xOff, armY, far.z],
    0.14,
  ));
  return spans.flat().map((seg, index) => (
    <group key={`wire-${index}`} position={seg.position} rotation={[0, seg.yaw, 0]}>
      <mesh rotation={[seg.pitch, 0, 0]}>
        <boxGeometry args={[0.012, 0.012, seg.length]} />
        <meshStandardMaterial color="#2f363c" {...ghostProps(isGhost)} />
      </mesh>
    </group>
  ));
};

const StreetLamp = ({ x, z, isGhost, castShadow }) => (
  <group position={[x, 0.09, z]}>
    <mesh position={[0, 1.45, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.07, 2.9, 0.07]} />
      <meshStandardMaterial color="#5c636a" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.28, 2.85, 0]}>
      <boxGeometry args={[0.55, 0.05, 0.08]} />
      <meshStandardMaterial color="#5c636a" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.5, 2.76, 0]}>
      <boxGeometry args={[0.18, 0.08, 0.16]} />
      <meshStandardMaterial color="#ffe082" emissive="#ffcc80" emissiveIntensity={0.8} {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const roadCollider = (key, road, sx, sy, sz) => (
  <CuboidCollider
    key={key}
    args={[(road.w / 2) * sx, 0.03, (road.d / 2) * sz]}
    position={[road.x * sx, colliderY(ROAD_Y) * sy, road.z * sz]}
    rotation={[0, road.yaw || 0, 0]}
  />
);

/**
 * 夜の住宅街の Y字路。手前（+Z）が一本道、奥で左右に分かれる。
 * 路面の上面はローカル Y=0.09。
 */
export const renderLaneLayout = ({
  isGhost, meshPosition, meshRotation, handlers, castShadow, isBuilding, nightFactor,
}) => {
  const lamp = 0.22 + nightFactor * 0.45;
  return (
    <group position={meshPosition} rotation={meshRotation} {...interactionProps(handlers)}>
      <Road {...STEM} isGhost={isGhost} castShadow={castShadow} />
      <Road {...FORK} isGhost={isGhost} castShadow={castShadow} />
      <Road {...LEFT_BRANCH} isGhost={isGhost} castShadow={castShadow} />
      <Road {...RIGHT_BRANCH} isGhost={isGhost} castShadow={castShadow} />

      <mesh position={[STEM.x - 1.15, 0.096, STEM.z]} receiveShadow={castShadow}>
        <boxGeometry args={[0.07, 0.012, 3.4]} />
        <meshStandardMaterial color="#d7d7d7" {...ghostProps(isGhost)} />
      </mesh>
      <mesh position={[0.08, 0.098, 1.35]}>
        <boxGeometry args={[0.1, 0.012, 0.7]} />
        <meshStandardMaterial color="#f2f2f2" {...ghostProps(isGhost)} />
      </mesh>
      <mesh position={[-0.18, 0.098, 0.95]} rotation={[0, 0.6, 0]}>
        <boxGeometry args={[0.1, 0.012, 0.75]} />
        <meshStandardMaterial color="#f2f2f2" {...ghostProps(isGhost)} />
      </mesh>
      <mesh position={[0.34, 0.098, 0.95]} rotation={[0, -0.6, 0]}>
        <boxGeometry args={[0.1, 0.012, 0.75]} />
        <meshStandardMaterial color="#f2f2f2" {...ghostProps(isGhost)} />
      </mesh>

      {HOUSES.map((house) => (
        <House key={house.id} house={house} isGhost={isGhost} castShadow={castShadow} />
      ))}
      <Bike position={[-2.35, 0.09, 3.45]} isGhost={isGhost} />
      <Bike position={[-2.35, 0.09, 3.85]} isGhost={isGhost} />

      <group position={[-2.45, 0.09, 4.35]}>
        <mesh position={[0, 0.21, 0]} castShadow={castShadow}>
          <boxGeometry args={[0.72, 0.42, 1.35]} />
          <meshStandardMaterial color="#eceff1" {...ghostProps(isGhost)} />
        </mesh>
        <mesh position={[0, 0.46, -0.05]}>
          <boxGeometry args={[0.64, 0.28, 0.55]} />
          <meshStandardMaterial color="#cfd8dc" {...ghostProps(isGhost)} />
        </mesh>
      </group>
      <mesh position={[2.45, 0.27, -0.35]} castShadow={castShadow}>
        <boxGeometry args={[0.62, 0.36, 1.15]} />
        <meshStandardMaterial color="#90a4ae" {...ghostProps(isGhost)} />
      </mesh>

      {POLES.map((pole) => (
        <UtilityPole key={`pole-${pole.z}`} x={pole.x} z={pole.z} isGhost={isGhost} castShadow={castShadow} />
      ))}
      <PowerLines isGhost={isGhost} />

      <StreetLamp x={2.25} z={1.05} isGhost={isGhost} castShadow={castShadow} />
      <StreetLamp x={-2.4} z={-2.55} isGhost={isGhost} castShadow={castShadow} />

      {!isGhost && !isBuilding && (
        <>
          <pointLight position={[1.7, 2.7, 1.15]} distance={5.5} intensity={lamp} color="#ffe0b2" />
          <pointLight position={[-1.1, 2.5, -2.7]} distance={4.5} intensity={lamp * 0.55} color="#ffe0b2" />
        </>
      )}
    </group>
  );
};

export const LANE_SHAPE_IDS = ['lane_layout'];

export const isLaneShape = (shape) => LANE_SHAPE_IDS.includes(shape);

export const getLaneMeshPosition = (shape) => (
  LANE_SHAPE_IDS.includes(shape) ? [0, -0.24, 0] : [0, 0, 0]
);

export const getLaneWalkColliders = (shape, sx, sy, sz) => {
  if (shape !== 'lane_layout') return null;
  return (
    <>
      {roadCollider('stem', STEM, sx, sy, sz)}
      {roadCollider('fork', FORK, sx, sy, sz)}
      {roadCollider('left', LEFT_BRANCH, sx, sy, sz)}
      {roadCollider('right', RIGHT_BRANCH, sx, sy, sz)}
      {HOUSES.map((house) => (
        <CuboidCollider
          key={`house-${house.id}`}
          args={[(house.w / 2) * sx, (house.h / 2) * sy, (house.d / 2) * sz]}
          position={[house.x * sx, colliderY(0.09 + house.h / 2) * sy, house.z * sz]}
        />
      ))}
    </>
  );
};

export const getLaneCollider = (shape, sx, sy, sz) => getLaneWalkColliders(shape, sx, sy, sz);
