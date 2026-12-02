import React from 'react';
import { CuboidCollider } from '@react-three/rapier';

const WALK = { stationWalk: true };
const MESH_Y_OFFSET = -0.24;
const FLOOR_Y = 0.1;
const colliderY = (localY) => localY + MESH_Y_OFFSET;

const ASPHALT = '#5c656c';
const WALK_COLOR = '#6e777f';
const CONCRETE = '#d4cfc4';
const CONCRETE_DARK = '#9a9488';
const PILLAR_COLOR = '#cfc8ba';
const YELLOW = '#fdd835';

/** 橋脚は、スロープ出口・信号・バス停が交わる地点 */
const PILLAR = { x: -0.15, z: -1.05, halfX: 0.58, halfZ: 0.52, height: 3.15 };
const DECK = { x: 2.15, z: -1.15, w: 10.4, h: 0.3, d: 2.8 };
const RAMP = { x: -1.55, z: -1.85, pitch: 0.18, len: 2.55, halfW: 1.2, clearH: 2.2 };
const ROAD = { x: 4.15, z: 0, halfX: 1.7, halfZ: 4.0 };
const SHOP = { x: -5.45, z: -0.15, halfX: 1.05, halfZ: 1.65, height: 2.4 };
const STOP = { x: 1.28, z: -2.15 };
const SIGNAL = { x: 2.05, z: 0.15 };
const FAR_PILLAR = { x: 6.45, z: -1.15, half: 0.42 };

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
    <meshStandardMaterial color={color} roughness={0.86} {...ghostProps(isGhost)} />
  </mesh>
);

const WallCollider = ({ args, position, rotation }) => (
  <CuboidCollider args={args} position={position} rotation={rotation} />
);

const ENTRY_STEPS = 3;

const buildEntryMeshes = (isGhost, castShadow) => (
  <>
    {Array.from({ length: ENTRY_STEPS }, (_, i) => (
      <mesh
        key={`road-entry-s-${i}`}
        position={[1.1, 0.03 + 0.05 * (i + 0.5), 4.22 + 0.28 * i]}
        receiveShadow={castShadow}
        userData={WALK}
      >
        <boxGeometry args={[3.2, 0.05, 0.28]} />
        <meshStandardMaterial color="#bdbdbd" roughness={0.82} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {Array.from({ length: ENTRY_STEPS }, (_, i) => (
      <mesh
        key={`road-entry-e-${i}`}
        position={[6.78 + 0.28 * i, 0.03 + 0.05 * (i + 0.5), 0.2]}
        receiveShadow={castShadow}
        userData={WALK}
      >
        <boxGeometry args={[0.28, 0.05, 2.2]} />
        <meshStandardMaterial color="#bdbdbd" roughness={0.82} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {Array.from({ length: ENTRY_STEPS }, (_, i) => (
      <mesh
        key={`road-entry-n-${i}`}
        position={[ROAD.x, 0.03 + 0.05 * (i + 0.5), -4.22 - 0.28 * i]}
        receiveShadow={castShadow}
        userData={WALK}
      >
        <boxGeometry args={[2.4, 0.05, 0.28]} />
        <meshStandardMaterial color="#bdbdbd" roughness={0.82} {...ghostProps(isGhost)} />
      </mesh>
    ))}
  </>
);

const buildEntryColliders = (sx, sy, sz) => (
  <>
    {Array.from({ length: ENTRY_STEPS }, (_, i) => (
      <CuboidCollider
        key={`road-entry-col-s-${i}`}
        args={[1.55 * sx, 0.025, 0.12 * sz]}
        position={[1.1 * sx, colliderY(0.03 + 0.05 * (i + 0.5)) * sy, (4.22 + 0.28 * i) * sz]}
      />
    ))}
    {Array.from({ length: ENTRY_STEPS }, (_, i) => (
      <CuboidCollider
        key={`road-entry-col-e-${i}`}
        args={[0.12 * sx, 0.025, 1.05 * sz]}
        position={[(6.78 + 0.28 * i) * sx, colliderY(0.03 + 0.05 * (i + 0.5)) * sy, 0.2 * sz]}
      />
    ))}
    {Array.from({ length: ENTRY_STEPS }, (_, i) => (
      <CuboidCollider
        key={`road-entry-col-n-${i}`}
        args={[1.15 * sx, 0.025, 0.12 * sz]}
        position={[ROAD.x * sx, colliderY(0.03 + 0.05 * (i + 0.5)) * sy, (-4.22 - 0.28 * i) * sz]}
      />
    ))}
  </>
);

const rampFloorWorld = () => {
  const localY = 0.05;
  const localZ = -RAMP.len / 2;
  const sin = Math.sin(RAMP.pitch);
  const cos = Math.cos(RAMP.pitch);
  return {
    y: FLOOR_Y + localY * cos - localZ * sin,
    z: RAMP.z + localY * sin + localZ * cos,
  };
};

const Tree = ({ position, isGhost, castShadow }) => (
  <group position={position}>
    <mesh position={[0, FLOOR_Y + 0.65, 0]} castShadow={castShadow}>
      <cylinderGeometry args={[0.07, 0.1, 1.05, 7]} />
      <meshStandardMaterial color="#5d4037" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, FLOOR_Y + 1.35, 0]} castShadow={castShadow}>
      <sphereGeometry args={[0.48, 8, 7]} />
      <meshStandardMaterial color="#2e7d32" roughness={0.85} {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderShop = ({ isGhost, castShadow }) => (
  <group position={[SHOP.x, FLOOR_Y, SHOP.z]}>
    <mesh position={[0, SHOP.height / 2, 0]} castShadow={castShadow} receiveShadow={castShadow}>
      <boxGeometry args={[SHOP.halfX * 2, SHOP.height, SHOP.halfZ * 2]} />
      <meshStandardMaterial color="#f7f4ee" roughness={0.7} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, SHOP.height + 0.07, 0]} castShadow={castShadow}>
      <boxGeometry args={[SHOP.halfX * 2 + 0.16, 0.12, SHOP.halfZ * 2 + 0.1]} />
      <meshStandardMaterial color="#eceff1" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[SHOP.halfX + 0.02, 1.25, 0]}>
      <boxGeometry args={[0.04, 1.7, 2.7]} />
      <meshStandardMaterial color="#90caf9" metalness={0.2} roughness={0.16} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[SHOP.halfX + 0.04, 0.55, 0]}>
      <boxGeometry args={[0.06, 1.05, 0.85]} />
      <meshStandardMaterial color="#455a64" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[SHOP.halfX + 0.28, 2.05, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.55, 0.08, 2.5]} />
      <meshStandardMaterial color="#e65100" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[SHOP.halfX + 0.06, 2.28, 0.2]} castShadow={castShadow}>
      <boxGeometry args={[0.08, 0.42, 1.35]} />
      <meshStandardMaterial color="#2e7d32" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[SHOP.halfX + 0.55, 0.02, 0.15]} receiveShadow={castShadow}>
      <boxGeometry args={[1.15, 0.03, 2.4]} />
      <meshStandardMaterial color="#efe6d6" roughness={0.9} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[SHOP.halfX + 0.7, 0.28, -0.85]} castShadow={castShadow}>
      <boxGeometry args={[0.7, 0.08, 0.32]} />
      <meshStandardMaterial color="#6d4c41" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[SHOP.halfX + 0.7, 0.42, -1.02]} castShadow={castShadow}>
      <boxGeometry args={[0.7, 0.22, 0.06]} />
      <meshStandardMaterial color="#5d4037" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[SHOP.halfX + 0.85, 0.28, 0.85]} castShadow={castShadow}>
      <boxGeometry args={[0.42, 0.32, 0.55]} />
      <meshStandardMaterial color="#78909c" metalness={0.25} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[SHOP.halfX + 0.62, 0.18, 0.35]} castShadow={castShadow}>
      <boxGeometry args={[0.28, 0.22, 0.28]} />
      <meshStandardMaterial color="#ef6c00" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderRamp = ({ isGhost, castShadow }) => {
  const wallX = RAMP.halfW - 0.06;
  const roofY = RAMP.clearH + 0.06;
  return (
    <group position={[RAMP.x, FLOOR_Y, RAMP.z]} rotation={[RAMP.pitch, 0, 0]}>
      <mesh position={[0, 0.05, -RAMP.len / 2]} receiveShadow={castShadow} userData={WALK}>
        <boxGeometry args={[RAMP.halfW * 2 - 0.12, 0.06, RAMP.len]} />
        <meshStandardMaterial color="#c4622d" roughness={0.8} {...ghostProps(isGhost)} />
      </mesh>
      {[-wallX, wallX].map((x) => (
        <mesh key={`ramp-wall-${x}`} position={[x, RAMP.clearH / 2, -RAMP.len / 2]} castShadow={castShadow}>
          <boxGeometry args={[0.1, RAMP.clearH, RAMP.len]} />
          <meshStandardMaterial color="#eceff1" roughness={0.7} {...ghostProps(isGhost)} />
        </mesh>
      ))}
      <mesh position={[0, roofY, -RAMP.len / 2]} castShadow={castShadow}>
        <boxGeometry args={[RAMP.halfW * 2 + 0.08, 0.1, RAMP.len]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.68} {...ghostProps(isGhost)} />
      </mesh>
      {[-0.3, -1.05, -1.8].map((z) => (
        <mesh key={`ramp-rib-${z}`} position={[0, roofY + 0.08, z]} castShadow={castShadow}>
          <boxGeometry args={[RAMP.halfW * 2 + 0.16, 0.08, 0.08]} />
          <meshStandardMaterial color="#cfd8dc" {...ghostProps(isGhost)} />
        </mesh>
      ))}
    </group>
  );
};

const renderPillar = ({ x, z, halfX, halfZ, height, rustBox, isGhost, castShadow }) => (
  <group position={[x, FLOOR_Y, z]}>
    <mesh position={[0, height / 2, 0]} castShadow={castShadow} receiveShadow={castShadow}>
      <boxGeometry args={[halfX * 2, height, halfZ * 2]} />
      <meshStandardMaterial color={PILLAR_COLOR} roughness={0.82} {...ghostProps(isGhost)} />
    </mesh>
    {rustBox && (
      <mesh position={[0.02, 1.85, halfZ + 0.06]} castShadow={castShadow}>
        <boxGeometry args={[0.55, 0.7, 0.1]} />
        <meshStandardMaterial color="#c47a45" roughness={0.7} {...ghostProps(isGhost)} />
      </mesh>
    )}
  </group>
);

const renderHighway = ({ isGhost, castShadow }) => {
  const deckY = FLOOR_Y + PILLAR.height + DECK.h / 2;
  return (
    <group>
      <mesh position={[DECK.x, deckY, DECK.z]} castShadow={castShadow} receiveShadow={castShadow}>
        <boxGeometry args={[DECK.w, DECK.h, DECK.d]} />
        <meshStandardMaterial color={CONCRETE} roughness={0.78} {...ghostProps(isGhost)} />
      </mesh>
      <mesh position={[DECK.x, deckY - DECK.h / 2 - 0.06, DECK.z]}>
        <boxGeometry args={[DECK.w - 0.2, 0.08, DECK.d - 0.25]} />
        <meshStandardMaterial color={CONCRETE_DARK} roughness={0.9} {...ghostProps(isGhost)} />
      </mesh>
      {[-0.85, -0.28, 0.28, 0.85].map((z) => (
        <mesh key={`girder-${z}`} position={[DECK.x, deckY - 0.22, DECK.z + z]}>
          <boxGeometry args={[DECK.w - 0.15, 0.1, 0.08]} />
          <meshStandardMaterial color="#8d887e" {...ghostProps(isGhost)} />
        </mesh>
      ))}
    </group>
  );
};

const renderSignal = ({ isGhost, castShadow, lampIntensity }) => (
  <group position={[SIGNAL.x, FLOOR_Y, SIGNAL.z]}>
    <mesh position={[0, 1.25, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.08, 2.5, 0.08]} />
      <meshStandardMaterial color="#546e7a" metalness={0.35} {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.85, 2.2, 0]} castShadow={castShadow}>
      <boxGeometry args={[1.7, 0.08, 0.08]} />
      <meshStandardMaterial color="#455a64" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[1.55, 1.95, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.22, 0.55, 0.14]} />
      <meshStandardMaterial color="#263238" {...ghostProps(isGhost)} />
    </mesh>
    {[
      [2.12, '#f44336', '#ef5350', 0.9],
      [1.95, '#ffeb3b', '#fdd835', 0.35],
      [1.78, '#4caf50', '#69f0ae', 0.55],
    ].map(([y, color, emissive, mul]) => (
      <mesh key={`lamp-${y}`} position={[1.55, y, 0.09]}>
        <boxGeometry args={[0.12, 0.12, 0.03]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={lampIntensity * mul}
          {...ghostProps(isGhost)}
        />
      </mesh>
    ))}
    <mesh position={[0.16, 1.35, 0]}>
      <boxGeometry args={[0.1, 0.28, 0.08]} />
      <meshStandardMaterial color="#263238" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.22, 1.4, 0]}>
      <boxGeometry args={[0.03, 0.08, 0.04]} />
      <meshStandardMaterial color="#66bb6a" emissive="#69f0ae" emissiveIntensity={lampIntensity * 0.4} {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderBusStop = ({ isGhost, castShadow }) => (
  <group position={[STOP.x, FLOOR_Y, STOP.z]}>
    <mesh position={[0, 0.02, 0]} receiveShadow={castShadow}>
      <boxGeometry args={[1.35, 0.03, 0.85]} />
      <meshStandardMaterial color={YELLOW} {...ghostProps(isGhost)} />
    </mesh>
    {[[-0.55, -0.32], [0.55, -0.32], [-0.55, 0.32], [0.55, 0.32]].map(([x, z]) => (
      <mesh key={`stop-post-${x}-${z}`} position={[x, 0.85, z]} castShadow={castShadow}>
        <boxGeometry args={[0.06, 1.65, 0.06]} />
        <meshStandardMaterial color="#546e7a" {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <mesh position={[0, 0.85, -0.32]}>
      <boxGeometry args={[1.05, 1.05, 0.03]} />
      <meshStandardMaterial color="#e3f2fd" metalness={0.15} roughness={0.2} transparent opacity={isGhost ? 0.35 : 0.55} />
    </mesh>
    <mesh position={[0, 1.7, 0]} castShadow={castShadow}>
      <boxGeometry args={[1.55, 0.07, 1.05]} />
      <meshStandardMaterial color="#cfd8dc" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 0.28, 0.05]} castShadow={castShadow}>
      <boxGeometry args={[0.85, 0.07, 0.32]} />
      <meshStandardMaterial color="#6d4c41" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 0.4, -0.12]} castShadow={castShadow}>
      <boxGeometry args={[0.85, 0.22, 0.05]} />
      <meshStandardMaterial color="#5d4037" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.85, 1.05, 0.35]} castShadow={castShadow}>
      <boxGeometry args={[0.05, 2.0, 0.05]} />
      <meshStandardMaterial color="#455a64" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.85, 1.95, 0.35]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.05, 14]} />
      <meshStandardMaterial color="#1565c0" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.85, 1.95, 0.4]}>
      <boxGeometry args={[0.22, 0.08, 0.02]} />
      <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderRoad = ({ isGhost, castShadow }) => (
  <group>
    <mesh position={[ROAD.x, 0.145, ROAD.z]} receiveShadow={castShadow}>
      <boxGeometry args={[ROAD.halfX * 2, 0.03, ROAD.halfZ * 2]} />
      <meshStandardMaterial
        color={ASPHALT}
        roughness={0.92}
        polygonOffset
        polygonOffsetFactor={1}
        polygonOffsetUnits={1}
        {...ghostProps(isGhost)}
      />
    </mesh>
    {[-2.6, -1.2, 0.4, 1.8, 3.0].map((z) => (
      <mesh key={`lane-${z}`} position={[ROAD.x - 0.15, 0.166, z]}>
        <boxGeometry args={[0.08, 0.01, 0.55]} />
        <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {[-1.15, -0.55, 0.05, 0.65, 1.25].map((x) => (
      <mesh key={`cross-${x}`} position={[ROAD.x + x, 0.168, SIGNAL.z]} userData={WALK}>
        <boxGeometry args={[0.22, 0.012, 2.6]} />
        <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost, 0.96)} />
      </mesh>
    ))}
    <mesh position={[ROAD.x + 0.55, 0.168, 1.55]} rotation={[0, 0.5, 0]}>
      <boxGeometry args={[0.55, 0.01, 0.1]} />
      <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

/**
 * 高架下の交差。-Z が奥、+Z が手前。
 * -X にスーパーと歩道橋のスロープ、+X に車道。
 * 床の上面はローカル Y=0.14 のまま。歩行は薄い床、設置は見えない配置面。
 */
export const renderRoadLayout = ({
  isGhost, meshPosition, meshRotation, handlers, castShadow, isBuilding, nightFactor,
}) => {
  const lampIntensity = isGhost ? 0.3 : (0.55 + nightFactor * 0.7);

  return (
    <group position={meshPosition} rotation={meshRotation} {...interactionProps(handlers)}>
      {buildEntryMeshes(isGhost, castShadow)}
      <WalkFloor args={[13.2, 0.08, 8.2]} position={[0, FLOOR_Y, 0]} isGhost={isGhost} castShadow={castShadow} />
      {renderRoad({ isGhost, castShadow })}

      <mesh position={[-0.2, 0.156, 0.95]} receiveShadow={castShadow}>
        <boxGeometry args={[4.3, 0.02, 0.28]} />
        <meshStandardMaterial color={YELLOW} roughness={0.65} {...ghostProps(isGhost)} />
      </mesh>
      <mesh position={[2.18, 0.156, 0.15]} receiveShadow={castShadow}>
        <boxGeometry args={[0.26, 0.02, 2.5]} />
        <meshStandardMaterial color={YELLOW} roughness={0.65} {...ghostProps(isGhost)} />
      </mesh>

      <mesh position={[-1.4, 0.15, 2.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.02, 14]} />
        <meshStandardMaterial color="#5d6368" {...ghostProps(isGhost)} />
      </mesh>

      {renderShop({ isGhost, castShadow })}
      <Tree position={[-4.05, 0, -2.35]} isGhost={isGhost} castShadow={castShadow} />
      <Tree position={[-4.15, 0, 2.15]} isGhost={isGhost} castShadow={castShadow} />
      {renderRamp({ isGhost, castShadow })}
      {[[-2.55, -1.45], [-0.55, -1.45]].map(([x, z]) => (
        <mesh key={`cone-${x}`} position={[x, FLOOR_Y + 0.16, z]} castShadow={castShadow}>
          <coneGeometry args={[0.1, 0.32, 8]} />
          <meshStandardMaterial color="#ef6c00" {...ghostProps(isGhost)} />
        </mesh>
      ))}

      {renderPillar({ ...PILLAR, rustBox: true, isGhost, castShadow })}
      {renderPillar({
        x: FAR_PILLAR.x,
        z: FAR_PILLAR.z,
        halfX: FAR_PILLAR.half,
        halfZ: FAR_PILLAR.half,
        height: PILLAR.height,
        isGhost,
        castShadow,
      })}
      {renderHighway({ isGhost, castShadow })}
      {renderSignal({ isGhost, castShadow, lampIntensity })}
      {renderBusStop({ isGhost, castShadow })}

      {[-2.4, -1.9].map((z) => (
        <mesh key={`rail-post-${z}`} position={[2.05, FLOOR_Y + 0.28, z]} castShadow={castShadow}>
          <boxGeometry args={[0.05, 0.5, 0.05]} />
          <meshStandardMaterial color="#2e7d32" {...ghostProps(isGhost)} />
        </mesh>
      ))}
      <mesh position={[2.05, FLOOR_Y + 0.48, -2.15]}>
        <boxGeometry args={[0.04, 0.04, 0.6]} />
        <meshStandardMaterial color="#2e7d32" {...ghostProps(isGhost)} />
      </mesh>

      {!isGhost && !isBuilding && (
        <pointLight
          position={[0.4, 2.4, -0.4]}
          distance={9}
          intensity={0.22 + nightFactor * 0.45}
          color="#fff8e1"
        />
      )}
    </group>
  );
};

export const ROAD_SHAPE_IDS = ['road_layout'];

export const isRoadShape = (shape) => ROAD_SHAPE_IDS.includes(shape);

export const getRoadMeshPosition = (shape) => (
  ROAD_SHAPE_IDS.includes(shape) ? [0, -0.24, 0] : [0, 0, 0]
);

export const getRoadWalkColliders = (shape, sx, sy, sz) => {
  if (shape !== 'road_layout') return null;
  const ramp = rampFloorWorld();
  return (
    <>
      {buildEntryColliders(sx, sy, sz)}
      <CuboidCollider args={[6.6 * sx, 0.04, 4.1 * sz]} position={[0, colliderY(FLOOR_Y) * sy, 0]} />
      <WallCollider
        args={[PILLAR.halfX * sx, (PILLAR.height / 2) * sy, PILLAR.halfZ * sz]}
        position={[PILLAR.x * sx, colliderY(FLOOR_Y + PILLAR.height / 2) * sy, PILLAR.z * sz]}
      />
      <WallCollider
        args={[FAR_PILLAR.half * sx, (PILLAR.height / 2) * sy, FAR_PILLAR.half * sz]}
        position={[FAR_PILLAR.x * sx, colliderY(FLOOR_Y + PILLAR.height / 2) * sy, FAR_PILLAR.z * sz]}
      />
      <WallCollider
        args={[SHOP.halfX * sx, (SHOP.height / 2) * sy, SHOP.halfZ * sz]}
        position={[SHOP.x * sx, colliderY(FLOOR_Y + SHOP.height / 2) * sy, SHOP.z * sz]}
      />
      <WallCollider
        args={[0.7 * sx, 0.85 * sy, 0.45 * sz]}
        position={[STOP.x * sx, colliderY(FLOOR_Y + 0.85) * sy, STOP.z * sz]}
      />
      <WallCollider
        args={[RAMP.halfW * sx, 0.04, (RAMP.len / 2) * sz]}
        position={[RAMP.x * sx, colliderY(ramp.y) * sy, ramp.z * sz]}
        rotation={[RAMP.pitch, 0, 0]}
      />
    </>
  );
};

export const getRoadCollider = (shape, sx, sy, sz) => (
  getRoadWalkColliders(shape, sx, sy, sz)
);
