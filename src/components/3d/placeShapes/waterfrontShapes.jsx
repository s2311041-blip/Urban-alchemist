import React from 'react';
import { CuboidCollider } from '@react-three/rapier';

const WALK = { stationWalk: true };
const MESH_Y_OFFSET = -0.24;
const FLOOR_Y = 0.1;
const colliderY = (localY) => localY + MESH_Y_OFFSET;

const CONCRETE = '#c4bfb6';
const PILLAR_COLOR = '#d7d1c4';

// +Z が手前（立つ場所）、-Z が奥。川は X 方向（進行方向に対して横）、高架は Z 方向。
const RIVER = { x: -1.45, z: -1.2, w: 5.2, d: 1.35 };
const PLAZA = { x: 0.15, z: 2.05, w: 10.4, d: 5.1 };
const LEFT_PATH = { x: -3.55, z: -3.25, w: 3.5, d: 2.5 };
const RIGHT_PATH = { x: 3.25, z: -1.85, w: 4.1, d: 5.1 };
const SIDE_PATH = { x: -4.85, z: -0.9, w: 1.05, d: 3.2 };
const DECK = { x: 2.85, z: -1.15, w: 4.7, d: 7.3, h: 0.28 };
const PILLARS = [
  { x: 1.05, z: 1.55, half: 0.34 },
  { x: 1.05, z: -1.25, half: 0.36 },
  { x: 1.05, z: -3.65, half: 0.32 },
  { x: 4.65, z: 0.85, half: 0.32 },
  { x: 4.65, z: -1.85, half: 0.34 },
  { x: 4.65, z: -3.85, half: 0.3 },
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

const WalkFloor = ({ args, position, isGhost, castShadow, color = CONCRETE }) => (
  <mesh position={position} receiveShadow={castShadow} userData={WALK}>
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

const ENTRY_STEPS = 3;

const buildEntryMeshes = (isGhost, castShadow) => (
  Array.from({ length: ENTRY_STEPS }, (_, i) => (
    <mesh
      key={`wf-entry-${i}`}
      position={[0.4, 0.03 + 0.05 * (i + 0.5), 4.7 + 0.28 * i]}
      receiveShadow={castShadow}
      userData={WALK}
    >
      <boxGeometry args={[3.6, 0.05, 0.28]} />
      <meshStandardMaterial color="#bdbdbd" roughness={0.82} {...ghostProps(isGhost)} />
    </mesh>
  ))
);

const buildEntryColliders = (sx, sy, sz) => (
  Array.from({ length: ENTRY_STEPS }, (_, i) => (
    <CuboidCollider
      key={`wf-entry-col-${i}`}
      args={[1.8 * sx, 0.025, 0.14 * sz]}
      position={[0.4 * sx, colliderY(0.03 + 0.05 * (i + 0.5)) * sy, (4.7 + 0.28 * i) * sz]}
    />
  ))
);

const Tree = ({ position, isGhost, castShadow, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, FLOOR_Y + 0.65, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.16, 1.2, 0.16]} />
      <meshStandardMaterial color="#5d4037" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, FLOOR_Y + 1.55, 0]} castShadow={castShadow}>
      <boxGeometry args={[1.15, 0.9, 1.15]} />
      <meshStandardMaterial color="#2e7d32" roughness={0.88} {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const StreetLamp = ({ position, isGhost, castShadow }) => (
  <group position={position}>
    <mesh position={[0, FLOOR_Y + 1.45, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.07, 2.9, 0.07]} />
      <meshStandardMaterial color="#546e7a" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.22, FLOOR_Y + 2.85, 0]}>
      <boxGeometry args={[0.48, 0.05, 0.08]} />
      <meshStandardMaterial color="#546e7a" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.42, FLOOR_Y + 2.76, 0]}>
      <boxGeometry args={[0.16, 0.08, 0.14]} />
      <meshStandardMaterial color="#ffe082" emissive="#ffcc80" emissiveIntensity={0.45} {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderRiver = ({ isGhost, castShadow }) => (
  <group position={[RIVER.x, 0.02, RIVER.z]}>
    <mesh position={[0, 0.015, 0]} receiveShadow={castShadow}>
      <boxGeometry args={[RIVER.w, 0.06, RIVER.d]} />
      <meshStandardMaterial color="#0277bd" roughness={0.32} metalness={0.12} {...ghostProps(isGhost, 0.94)} />
    </mesh>
    <mesh position={[0, 0.05, 0]}>
      <boxGeometry args={[RIVER.w - 0.18, 0.02, RIVER.d - 0.16]} />
      <meshStandardMaterial color="#4fc3f7" roughness={0.08} metalness={0.28} transparent opacity={isGhost ? 0.35 : 0.72} />
    </mesh>
  </group>
);

const renderBridge = ({ isGhost, castShadow }) => (
  <group position={[-2.55, FLOOR_Y, RIVER.z]}>
    <mesh position={[0, 0.07, 0]} castShadow={castShadow} receiveShadow={castShadow}>
      <boxGeometry args={[1.35, 0.08, RIVER.d + 0.45]} />
      <meshStandardMaterial color="#8d6e63" roughness={0.82} {...ghostProps(isGhost)} />
    </mesh>
    {[-0.55, 0.55].map((x) => (
      <mesh key={`bridge-rail-${x}`} position={[x, 0.32, 0]}>
        <boxGeometry args={[0.05, 0.4, RIVER.d + 0.2]} />
        <meshStandardMaterial color="#6d4c41" {...ghostProps(isGhost)} />
      </mesh>
    ))}
  </group>
);

const renderFence = ({ isGhost, castShadow }) => {
  const posts = [];
  for (let i = 0; i < 4; i += 1) {
    const x = RIVER.x - RIVER.w / 2 + 0.7 + i * 1.15;
    posts.push([-0.55, x], [0.55, x]);
  }
  return (
    <>
      {posts.map(([zSide, x]) => (
        <mesh key={`fence-${zSide}-${x}`} position={[x, FLOOR_Y + 0.28, RIVER.z + zSide * (RIVER.d / 2 + 0.08)]} castShadow={castShadow}>
          <boxGeometry args={[0.06, 0.48, 0.06]} />
          <meshStandardMaterial color="#8d6e63" {...ghostProps(isGhost)} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={`fence-rail-${side}`} position={[RIVER.x + 0.3, FLOOR_Y + 0.46, RIVER.z + side * (RIVER.d / 2 + 0.08)]}>
          <boxGeometry args={[3.6, 0.05, 0.05]} />
          <meshStandardMaterial color="#a1887f" {...ghostProps(isGhost)} />
        </mesh>
      ))}
    </>
  );
};

const renderClock = ({ isGhost, castShadow }) => (
  <group position={[-0.35, FLOOR_Y, -2.55]}>
    <mesh position={[0, 1.2, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.08, 2.4, 0.08]} />
      <meshStandardMaterial color="#546e7a" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 2.25, 0.05]} castShadow={castShadow}>
      <boxGeometry args={[0.62, 0.62, 0.06]} />
      <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.1, 2.25, 0.09]}>
      <boxGeometry args={[0.2, 0.035, 0.02]} />
      <meshStandardMaterial color="#37474f" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 2.36, 0.09]}>
      <boxGeometry args={[0.035, 0.18, 0.02]} />
      <meshStandardMaterial color="#37474f" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderSteps = ({ isGhost, castShadow }) => (
  Array.from({ length: 4 }, (_, i) => (
    <mesh
      key={`water-step-${i}`}
      position={[-4.35, 0.125 - 0.02 * i, 1.05 - 0.36 * i]}
      receiveShadow={castShadow}
      userData={WALK}
    >
      <boxGeometry args={[2.15, 0.08, 0.34]} />
      <meshStandardMaterial color={i % 2 ? '#8f8b84' : '#a39e96'} roughness={0.92} {...ghostProps(isGhost)} />
    </mesh>
  ))
);

/**
 * 高架下の水辺。手前で道が左右に分かれ、あいだを川が横切る。
 * 高速道路は前後（Z）。床の上面はローカル Y=0.138。
 */
export const renderWaterfrontLayout = ({
  isGhost, meshPosition, meshRotation, handlers, castShadow, isBuilding, nightFactor,
}) => {
  const deckY = FLOOR_Y + 3.15 + DECK.h / 2;
  return (
    <group position={meshPosition} rotation={meshRotation} {...interactionProps(handlers)}>
      {buildEntryMeshes(isGhost, castShadow)}
      <WalkFloor args={[PLAZA.w, 0.076, PLAZA.d]} position={[PLAZA.x, FLOOR_Y, PLAZA.z]} isGhost={isGhost} castShadow={castShadow} />
      <WalkFloor args={[LEFT_PATH.w, 0.076, LEFT_PATH.d]} position={[LEFT_PATH.x, FLOOR_Y, LEFT_PATH.z]} isGhost={isGhost} castShadow={castShadow} color="#b7b2a8" />
      <WalkFloor args={[RIGHT_PATH.w, 0.076, RIGHT_PATH.d]} position={[RIGHT_PATH.x, FLOOR_Y, RIGHT_PATH.z]} isGhost={isGhost} castShadow={castShadow} />
      <WalkFloor args={[SIDE_PATH.w, 0.076, SIDE_PATH.d]} position={[SIDE_PATH.x, FLOOR_Y, SIDE_PATH.z]} isGhost={isGhost} castShadow={castShadow} color="#b7b2a8" />

      {renderRiver({ isGhost, castShadow })}
      {renderBridge({ isGhost, castShadow })}
      {renderFence({ isGhost, castShadow })}
      {renderSteps({ isGhost, castShadow })}
      {renderClock({ isGhost, castShadow })}

      <Tree position={[5.15, 0, -0.35]} isGhost={isGhost} castShadow={castShadow} scale={1.15} />
      <Tree position={[5.05, 0, -2.55]} isGhost={isGhost} castShadow={castShadow} scale={1.25} />
      <Tree position={[-4.7, 0, -3.35]} isGhost={isGhost} castShadow={castShadow} scale={0.85} />
      <Tree position={[-1.7, 0, -3.55]} isGhost={isGhost} castShadow={castShadow} scale={0.95} />

      <StreetLamp position={[-4.15, 0, 2.15]} isGhost={isGhost} castShadow={castShadow} />
      <StreetLamp position={[4.15, 0, 0.35]} isGhost={isGhost} castShadow={castShadow} />
      <StreetLamp position={[3.55, 0, -3.15]} isGhost={isGhost} castShadow={castShadow} />

      {PILLARS.map((pillar) => (
        <mesh key={`wf-pillar-${pillar.x}-${pillar.z}`} position={[pillar.x, FLOOR_Y + 1.55, pillar.z]} castShadow={castShadow}>
          <boxGeometry args={[pillar.half * 2, 3.1, pillar.half * 2]} />
          <meshStandardMaterial color={PILLAR_COLOR} roughness={0.82} {...ghostProps(isGhost)} />
        </mesh>
      ))}
      <mesh position={[DECK.x, deckY, DECK.z]} castShadow={castShadow} receiveShadow={castShadow}>
        <boxGeometry args={[DECK.w, DECK.h, DECK.d]} />
        <meshStandardMaterial color="#cfc8ba" roughness={0.78} {...ghostProps(isGhost)} />
      </mesh>
      <mesh position={[DECK.x, deckY - 0.18, DECK.z]}>
        <boxGeometry args={[DECK.w - 0.25, 0.06, DECK.d - 0.2]} />
        <meshStandardMaterial color="#9a9488" roughness={0.9} {...ghostProps(isGhost)} />
      </mesh>

      {!isGhost && !isBuilding && (
        <pointLight position={[2.4, 2.6, 0.2]} distance={10} intensity={0.16 + nightFactor * 0.3} color="#fff8e1" />
      )}
    </group>
  );
};

export const WATERFRONT_SHAPE_IDS = ['waterfront_layout'];

export const isWaterfrontShape = (shape) => WATERFRONT_SHAPE_IDS.includes(shape);

export const getWaterfrontMeshPosition = (shape) => (
  WATERFRONT_SHAPE_IDS.includes(shape) ? [0, -0.24, 0] : [0, 0, 0]
);

export const getWaterfrontWalkColliders = (shape, sx, sy, sz) => {
  if (shape !== 'waterfront_layout') return null;
  return (
    <>
      {buildEntryColliders(sx, sy, sz)}
      {floorCollider('plaza', PLAZA, sx, sy, sz)}
      {floorCollider('left', LEFT_PATH, sx, sy, sz)}
      {floorCollider('right', RIGHT_PATH, sx, sy, sz)}
      {floorCollider('side', SIDE_PATH, sx, sy, sz)}
      {PILLARS.map((pillar) => (
        <CuboidCollider
          key={`wf-pillar-col-${pillar.x}-${pillar.z}`}
          args={[pillar.half * sx, 1.55 * sy, pillar.half * sz]}
          position={[pillar.x * sx, colliderY(FLOOR_Y + 1.55) * sy, pillar.z * sz]}
        />
      ))}
    </>
  );
};

export const getWaterfrontCollider = (shape, sx, sy, sz) => getWaterfrontWalkColliders(shape, sx, sy, sz);
