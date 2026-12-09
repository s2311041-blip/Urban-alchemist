import React from 'react';
import { CuboidCollider } from '@react-three/rapier';

const WALK = { stationWalk: true };
const MESH_Y_OFFSET = -0.24;
const FLOOR_Y = 0.1;
const colliderY = (localY) => localY + MESH_Y_OFFSET;

const ASPHALT = '#4a5156';
const WALK_COLOR = '#5e666c';
const GRASS = '#cbb98a';
const WEED = '#7d8f3e';
const YELLOW = '#f9a825';

const ROAD_LEN = 11.6;
const SIDEWALK_POLES = [
  { x: -2.75, z: 3.7 },
  { x: -2.7, z: -3.6 },
];
const DIRT_POLE = { x: -3.7, z: 0.35 };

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

const WalkFloor = ({ args, position, isGhost, castShadow, color = WALK_COLOR }) => (
  <mesh position={position} receiveShadow={castShadow} userData={WALK}>
    <boxGeometry args={args} />
    <meshStandardMaterial color={color} roughness={0.9} {...ghostProps(isGhost)} />
  </mesh>
);

const WallCollider = ({ args, position }) => (
  <CuboidCollider args={args} position={position} />
);

const buildEntryCollider = (sx, sy, sz) => (
  <CuboidCollider
    args={[2.4 * sx, 0.05, 1.15 * sz]}
    position={[-1.6 * sx, colliderY(-0.02) * sy, 6.35 * sz]}
    rotation={[-0.2, 0, 0]}
  />
);

const renderUtilityPole = ({ position, isGhost, castShadow, kind = 'sidewalk' }) => (
  <group position={[position.x, FLOOR_Y, position.z]}>
    <mesh position={[0, 1.7, 0]} castShadow={castShadow}>
      <cylinderGeometry args={kind === 'dirt' ? [0.2, 0.26, 3.5, 8] : [0.13, 0.16, 3.4, 8]} />
      <meshStandardMaterial color={kind === 'dirt' ? '#90a4ae' : '#263238'} roughness={0.75} {...ghostProps(isGhost)} />
    </mesh>
    {kind === 'sidewalk' && (
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.14, 8]} />
        <meshStandardMaterial color="#ef6c00" {...ghostProps(isGhost)} />
      </mesh>
    )}
    <mesh position={[0.05, 3.05, 0]}>
      <boxGeometry args={[0.55, 0.05, 0.05]} />
      <meshStandardMaterial color="#546e7a" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderCar = ({ position, color, isGhost, castShadow, facing = 1 }) => (
  <group position={position} rotation={[0, facing > 0 ? 0 : Math.PI, 0]}>
    <mesh position={[0, 0.32, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.82, 0.4, 1.7]} />
      <meshStandardMaterial color={color} roughness={0.55} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 0.56, 0.15]}>
      <boxGeometry args={[0.7, 0.28, 0.7]} />
      <meshStandardMaterial color="#cfd8dc" metalness={0.2} roughness={0.2} {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

/**
 * 幹線道路沿いの狭い歩道。-X が歩道と電柱、+X が車道。
 * 床の上面はローカル Y=0.14 のまま。
 */
export const renderRoadLayout = ({
  isGhost, meshPosition, meshRotation, handlers, castShadow, isBuilding, nightFactor,
}) => (
  <group position={meshPosition} rotation={meshRotation} {...interactionProps(handlers)}>
    <mesh position={[-4.55, FLOOR_Y + 0.8, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.08, 1.55, ROAD_LEN]} />
      <meshStandardMaterial color="#c5ccd1" roughness={0.72} metalness={0.15} {...ghostProps(isGhost)} />
    </mesh>
    {[-5.2, -3.4, -1.6, 0.2, 2.0, 3.8, 5.2].map((z) => (
      <mesh key={`fence-post-${z}`} position={[-4.55, FLOOR_Y + 0.85, z]} castShadow={castShadow}>
        <boxGeometry args={[0.1, 1.7, 0.08]} />
        <meshStandardMaterial color="#90a4ae" {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <mesh position={[-3.55, FLOOR_Y - 0.01, 0]} receiveShadow={castShadow}>
      <boxGeometry args={[1.35, 0.05, ROAD_LEN]} />
      <meshStandardMaterial color={GRASS} roughness={1} {...ghostProps(isGhost)} />
    </mesh>
    {[-4.8, -3.0, -1.2, 0.6, 2.4, 4.2].map((z) => (
      <mesh key={`weed-${z}`} position={[-3.45, FLOOR_Y + 0.14, z]} castShadow={castShadow}>
        <coneGeometry args={[0.2, 0.32, 5]} />
        <meshStandardMaterial color={WEED} roughness={0.95} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <WalkFloor args={[2.6, 0.08, ROAD_LEN]} position={[-1.85, FLOOR_Y, 0]} isGhost={isGhost} castShadow={castShadow} color={WALK_COLOR} />
    {[-4.8, -3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6, 4.8].map((z) => (
      <mesh key={`tactile-${z}`} position={[-1.35, 0.15, z]}>
        <boxGeometry args={[0.42, 0.02, 0.55]} />
        <meshStandardMaterial color={YELLOW} roughness={0.75} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <mesh position={[-0.95, FLOOR_Y + 0.04, 0]}>
      <boxGeometry args={[0.12, 0.08, ROAD_LEN - 0.2]} />
      <meshStandardMaterial color="#eceff1" {...ghostProps(isGhost)} />
    </mesh>
    {[-4.6, -2.8, -1.0, 0.8, 2.6, 4.4].map((z) => (
      <mesh key={`rail-${z}`} position={[-0.78, FLOOR_Y + 0.32, z]} castShadow={castShadow}>
        <boxGeometry args={[0.06, 0.7, 0.06]} />
        <meshStandardMaterial color="#b0bec5" {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <mesh position={[-0.78, FLOOR_Y + 0.55, 0]}>
      <boxGeometry args={[0.05, 0.05, ROAD_LEN - 0.8]} />
      <meshStandardMaterial color="#cfd8dc" {...ghostProps(isGhost)} />
    </mesh>

    <mesh position={[2.55, 0.05, 0]} receiveShadow={castShadow}>
      <boxGeometry args={[6.3, 0.045, ROAD_LEN + 0.4]} />
      <meshStandardMaterial color={ASPHALT} roughness={0.94} {...ghostProps(isGhost)} />
    </mesh>
    {[-4.4, -2.6, -0.8, 1.0, 2.8, 4.6].map((z) => (
      <mesh key={`lane-${z}`} position={[2.55, 0.08, z]}>
        <boxGeometry args={[0.1, 0.012, 0.7]} />
        <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {renderCar({ position: [1.15, 0.08, -1.5], color: '#eceff1', isGhost, castShadow, facing: 1 })}
    {renderCar({ position: [3.55, 0.08, 1.2], color: '#c62828', isGhost, castShadow, facing: -1 })}
    {SIDEWALK_POLES.map((position) => (
      <React.Fragment key={`pole-${position.z}`}>
        {renderUtilityPole({ position, isGhost, castShadow })}
      </React.Fragment>
    ))}
    {renderUtilityPole({ position: DIRT_POLE, isGhost, castShadow, kind: 'dirt' })}
    <mesh position={[-2.72, FLOOR_Y + 3.2, 0.05]}>
      <boxGeometry args={[0.02, 0.02, 7.5]} />
      <meshStandardMaterial color="#37474f" {...ghostProps(isGhost)} />
    </mesh>

    {!isGhost && !isBuilding && (
      <pointLight position={[-1.2, 2.6, 0.2]} distance={9} intensity={0.2 + nightFactor * 0.4} color="#fff8e1" />
    )}
  </group>
);

export const ROAD_SHAPE_IDS = ['road_layout'];

export const isRoadShape = (shape) => ROAD_SHAPE_IDS.includes(shape);

export const getRoadMeshPosition = (shape) => (
  ROAD_SHAPE_IDS.includes(shape) ? [0, -0.24, 0] : [0, 0, 0]
);

export const getRoadWalkColliders = (shape, sx, sy, sz) => {
  if (shape !== 'road_layout') return null;
  return (
    <>
      {buildEntryCollider(sx, sy, sz)}
      <CuboidCollider args={[6.6 * sx, 0.04, (ROAD_LEN / 2) * sz]} position={[0, colliderY(FLOOR_Y) * sy, 0]} />
      {SIDEWALK_POLES.map((position) => (
        <WallCollider
          key={`pole-col-${position.z}`}
          args={[0.16 * sx, 1.7 * sy, 0.16 * sz]}
          position={[position.x * sx, colliderY(FLOOR_Y + 1.7) * sy, position.z * sz]}
        />
      ))}
      <WallCollider
        args={[0.22 * sx, 1.75 * sy, 0.22 * sz]}
        position={[DIRT_POLE.x * sx, colliderY(FLOOR_Y + 1.75) * sy, DIRT_POLE.z * sz]}
      />
    </>
  );
};

export const getRoadCollider = (shape, sx, sy, sz) => (
  getRoadWalkColliders(shape, sx, sy, sz)
);
