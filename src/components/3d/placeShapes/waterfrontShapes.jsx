import React from 'react';
import { CuboidCollider } from '@react-three/rapier';

const WALK_USER = { stationWalk: true };
const MESH_Y_OFFSET = -0.24;
const FLOOR_Y = 0.1;
const colliderY = (localY) => localY + MESH_Y_OFFSET;

const TILE = '#b7b3ab';
const TILE_DARK = '#8d887e';
const WOOD = '#d7b48a';
const WOOD_DARK = '#8d6a45';
const WOOD_GAP = '#6d4c35';

// -X が水辺とデッキ、その隣に木、さらに歩道、+X が段差の先の車道。面は重ねない。
const WATER = { x: -5.05, z: 0.4, w: 1.9, d: 8.6 };
const DECK = { x: -3.35, z: 0.5, w: 2.5, d: 7.6 };
const WALK = { x: 0.25, z: 0.5, w: 4.7, d: 8.2 };
const ROAD = { x: 3.9, z: 0.45, w: 2.5, d: 8.6 };
const TREE_X = -3.9;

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

const WalkFloor = ({ args, position, isGhost, castShadow, color = TILE }) => (
    <mesh position={position} receiveShadow={castShadow} userData={WALK_USER}>
    <boxGeometry args={args} />
    <meshStandardMaterial color={color} roughness={0.9} {...ghostProps(isGhost)} />
  </mesh>
);

const floorCollider = (key, slab, sx, sy, sz) => (
  <CuboidCollider
    key={key}
    args={[(slab.w / 2) * sx, 0.038, (slab.d / 2) * sz]}
    position={[slab.x * sx, colliderY(FLOOR_Y) * sy, slab.z * sz]}
  />
);

const buildEntryCollider = (sx, sy, sz) => (
  <CuboidCollider
    args={[1.8 * sx, 0.05, 1.15 * sz]}
    position={[0.4 * sx, colliderY(-0.02) * sy, 4.85 * sz]}
    rotation={[-0.2, 0, 0]}
  />
);

const Tree = ({ position, isGhost, castShadow, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, FLOOR_Y + 0.85, 0]} castShadow={castShadow}>
      <cylinderGeometry args={[0.1, 0.14, 1.5, 8]} />
      <meshStandardMaterial color="#5d4037" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, FLOOR_Y + 1.85, 0]} castShadow={castShadow}>
      <sphereGeometry args={[0.62, 10, 8]} />
      <meshStandardMaterial color="#2e7d32" roughness={0.88} {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const Bench = ({ position, rotation = 0, isGhost, castShadow }) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[-0.45, FLOOR_Y + 0.22, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.08, 0.4, 0.08]} />
      <meshStandardMaterial color={WOOD_DARK} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.45, FLOOR_Y + 0.22, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.08, 0.4, 0.08]} />
      <meshStandardMaterial color={WOOD_DARK} {...ghostProps(isGhost)} />
    </mesh>
    {[-0.16, 0, 0.16].map((z) => (
      <mesh key={`seat-${z}`} position={[0, FLOOR_Y + 0.4, z]} castShadow={castShadow}>
        <boxGeometry args={[1.15, 0.06, 0.1]} />
        <meshStandardMaterial color={WOOD} roughness={0.72} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {[-0.12, 0.08].map((y) => (
      <mesh key={`back-${y}`} position={[0, FLOOR_Y + 0.58 + y, -0.16]} castShadow={castShadow}>
        <boxGeometry args={[1.15, 0.07, 0.06]} />
        <meshStandardMaterial color={WOOD} roughness={0.72} {...ghostProps(isGhost)} />
      </mesh>
    ))}
  </group>
);

/**
 * 水辺のデッキ、木の列、歩道、段差、車道を横に並べる。歩道は車道に被せない。
 * 床の上面はローカル Y=0.138。
 */
export const renderWaterfrontLayout = ({
  isGhost, meshPosition, meshRotation, handlers, castShadow, isBuilding, nightFactor,
}) => (
  <group position={meshPosition} rotation={meshRotation} {...interactionProps(handlers)}>
    <mesh position={[WATER.x, 0.02, WATER.z]} receiveShadow={castShadow}>
      <boxGeometry args={[WATER.w, 0.05, WATER.d]} />
      <meshStandardMaterial color="#0277bd" roughness={0.28} metalness={0.18} transparent opacity={isGhost ? 0.4 : 0.85} />
    </mesh>
    <WalkFloor args={[DECK.w, 0.08, DECK.d]} position={[DECK.x, FLOOR_Y, DECK.z]} isGhost={isGhost} castShadow={castShadow} color={WOOD} />
    {[-2.6, -1.8, -1.0, -0.2, 0.6, 1.4, 2.2, 3.0].map((z) => (
      <mesh key={`plank-${z}`} position={[DECK.x, FLOOR_Y + 0.042, z]}>
        <boxGeometry args={[DECK.w - 0.08, 0.012, 0.045]} />
        <meshStandardMaterial color={WOOD_GAP} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {[-2.8, -1.2, 0.4, 2.0, 3.4].map((z) => (
      <mesh key={`rail-post-${z}`} position={[DECK.x - DECK.w / 2 + 0.12, FLOOR_Y + 0.48, z]} castShadow={castShadow}>
        <boxGeometry args={[0.06, 0.9, 0.06]} />
        <meshStandardMaterial color="#cfd8dc" metalness={0.35} roughness={0.4} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <mesh position={[DECK.x - DECK.w / 2 + 0.12, FLOOR_Y + 0.86, DECK.z]}>
      <boxGeometry args={[0.05, 0.05, DECK.d - 0.4]} />
      <meshStandardMaterial color="#eceff1" metalness={0.4} roughness={0.35} {...ghostProps(isGhost)} />
    </mesh>
    {[-1.6, 0.5, 2.5].map((z) => (
      <mesh key={`tree-soil-${z}`} position={[TREE_X, FLOOR_Y + 0.05, z]}>
        <cylinderGeometry args={[0.42, 0.48, 0.04, 10]} />
        <meshStandardMaterial color="#8d6e63" roughness={1} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <WalkFloor args={[WALK.w, 0.08, WALK.d]} position={[WALK.x, FLOOR_Y, WALK.z]} isGhost={isGhost} castShadow={castShadow} />
    {[-2.4, -0.8, 0.8, 2.4, 3.8].map((z) => (
      <mesh key={`tile-${z}`} position={[WALK.x, FLOOR_Y + 0.045, z]}>
        <boxGeometry args={[WALK.w - 0.2, 0.008, 0.035]} />
        <meshStandardMaterial color={TILE_DARK} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <mesh position={[2.5, FLOOR_Y + 0.02, WALK.z]}>
      <boxGeometry args={[0.16, 0.1, WALK.d]} />
      <meshStandardMaterial color="#eceff1" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[ROAD.x, 0.03, ROAD.z]} receiveShadow={castShadow}>
      <boxGeometry args={[ROAD.w, 0.045, ROAD.d]} />
      <meshStandardMaterial color="#4e5458" roughness={0.94} {...ghostProps(isGhost)} />
    </mesh>
    {[-2.6, -1.0, 0.6, 2.2, 3.6].map((z) => (
      <mesh key={`lane-${z}`} position={[ROAD.x, 0.06, z]}>
        <boxGeometry args={[0.08, 0.01, 0.65]} />
        <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
      </mesh>
    ))}

    <Bench position={[-2.7, 0, 0.2]} rotation={Math.PI / 2} isGhost={isGhost} castShadow={castShadow} />
    <Bench position={[-2.7, 0, 2.3]} rotation={Math.PI / 2} isGhost={isGhost} castShadow={castShadow} />
    {[-1.6, 0.5, 2.5].map((z) => (
      <Tree key={`tree-${z}`} position={[TREE_X, 0, z]} isGhost={isGhost} castShadow={castShadow} scale={0.95} />
    ))}

    {!isGhost && !isBuilding && (
      <pointLight position={[-1.6, 2.4, 1.2]} distance={10} intensity={0.16 + nightFactor * 0.35} color="#fff8e1" />
    )}
  </group>
);

export const WATERFRONT_SHAPE_IDS = ['waterfront_layout'];

export const isWaterfrontShape = (shape) => WATERFRONT_SHAPE_IDS.includes(shape);

export const getWaterfrontMeshPosition = (shape) => (
  WATERFRONT_SHAPE_IDS.includes(shape) ? [0, -0.24, 0] : [0, 0, 0]
);

export const getWaterfrontWalkColliders = (shape, sx, sy, sz) => {
  if (shape !== 'waterfront_layout') return null;
  return (
    <>
      {buildEntryCollider(sx, sy, sz)}
      {floorCollider('deck', DECK, sx, sy, sz)}
      {floorCollider('walk', WALK, sx, sy, sz)}
      {floorCollider('road', ROAD, sx, sy, sz)}
    </>
  );
};

export const getWaterfrontCollider = (shape, sx, sy, sz) => getWaterfrontWalkColliders(shape, sx, sy, sz);
