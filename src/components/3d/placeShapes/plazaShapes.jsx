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

const RoadSurface = ({ args, position, isGhost, castShadow }) => (
  <mesh position={position} receiveShadow={castShadow}>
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

const PLAZA_FLOOR_HALF_X = 4.75;
const PLAZA_FLOOR_TOP = FLOOR_Y + 0.05;
const PLAZA_SIDE_Z0 = -2.8;
const PLAZA_SIDE_Z1 = 3.1;
const PLAZA_ISLAND_LOCAL_Y = -0.1;
const PLAZA_SIDE_RUN = 1.6;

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

const TILE = '#c5ced6';
const HOTEL = { x: -3.7, z: 0.15, w: 2.2, d: 5.8, h: 2.55 };
const DRIVE = { x: -1.05, z: 0.15, w: 3.15, d: 5.2 };
const SIDEWALK = { x: 1.4, z: 0.15, w: 2.15, d: 7.8 };
const MAIN_ROAD = { x: 3.85, z: 0.15, w: 2.7, d: 8.2 };
const HEDGE = [
  { x: 0.02, z: 1.15, w: 0.46, d: 1.2 },
  { x: 0.02, z: -1.15, w: 0.46, d: 1.15 },
];
const BOLLARD = { x: 0.85, z: -2.35 };
const LAMP = { x: 2.2, z: 2.15 };
const SIGN_FONT = '"Hiragino Sans", "Yu Gothic", sans-serif';

const makeStopTexture = () => {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fafafa';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 132px ${SIGN_FONT}`;
  ctx.fillText('止まれ', canvas.width / 2, canvas.height / 2 + 6);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};
const STOP_TEXTURE = makeStopTexture();

const renderHotel = ({ isGhost, castShadow }) => (
  <group position={[HOTEL.x, FLOOR_Y, HOTEL.z]}>
    <mesh position={[0, HOTEL.h / 2, 0]} castShadow={castShadow} receiveShadow={castShadow}>
      <boxGeometry args={[HOTEL.w, HOTEL.h, HOTEL.d]} />
      <meshStandardMaterial color="#e6dcc8" roughness={0.78} {...ghostProps(isGhost)} />
    </mesh>
    {[-0.7, -0.15, 0.4, 0.95].map((y) => (
      <mesh key={`floor-${y}`} position={[HOTEL.w / 2 + 0.02, y, 0]}>
        <boxGeometry args={[0.04, 0.06, HOTEL.d - 0.2]} />
        <meshStandardMaterial color="#b7aa96" {...ghostProps(isGhost)} />
      </mesh>
    ))}
    <mesh position={[HOTEL.w / 2 + 0.03, 0.45, 0]}>
      <boxGeometry args={[0.08, 0.85, 2.4]} />
      <meshStandardMaterial color="#4e463c" roughness={0.9} {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderHedge = ({ isGhost, castShadow }) => (
  <>
    {HEDGE.map((hedge) => (
      <group key={`hedge-${hedge.z}`} position={[hedge.x, FLOOR_Y, hedge.z]}>
        <mesh position={[0, 0.7, 0]} castShadow={castShadow}>
          <boxGeometry args={[hedge.w, 1.35, hedge.d]} />
          <meshStandardMaterial color="#2e7d32" roughness={0.9} {...ghostProps(isGhost)} />
        </mesh>
        <mesh position={[0, 1.28, 0]}>
          <boxGeometry args={[hedge.w + 0.08, 0.22, hedge.d + 0.08]} />
          <meshStandardMaterial color="#1b5e20" roughness={0.92} {...ghostProps(isGhost)} />
        </mesh>
      </group>
    ))}
  </>
);

const renderStopMark = ({ isGhost }) => (
  <group position={[-0.7, 0.1, 0.15]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.15, 0.66]} />
      <meshBasicMaterial
        map={STOP_TEXTURE || undefined}
        color="#fafafa"
        transparent
        opacity={isGhost ? 0.62 : 1}
        toneMapped={false}
        depthWrite={false}
        side={THREE.DoubleSide}
        polygonOffset
        polygonOffsetFactor={-2}
        polygonOffsetUnits={-2}
      />
    </mesh>
    <mesh position={[1.2, -0.02, 0]}>
      <boxGeometry args={[0.1, 0.02, 3.2]} />
      <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderBollard = ({ isGhost, castShadow }) => (
  <group position={[BOLLARD.x, FLOOR_Y, BOLLARD.z]}>
    <mesh position={[0, 0.42, 0]} castShadow={castShadow}>
      <cylinderGeometry args={[0.07, 0.08, 0.82, 8]} />
      <meshStandardMaterial color="#263238" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 0.86, 0]}>
      <cylinderGeometry args={[0.09, 0.09, 0.08, 8]} />
      <meshStandardMaterial color="#eceff1" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderStreetLamp = ({ isGhost, castShadow }) => (
  <group position={[LAMP.x, FLOOR_Y, LAMP.z]}>
    <mesh position={[0, 1.35, 0]} castShadow={castShadow}>
      <cylinderGeometry args={[0.045, 0.06, 2.6, 8]} />
      <meshStandardMaterial color="#37474f" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0.16, 2.55, 0]}>
      <boxGeometry args={[0.42, 0.08, 0.16]} />
      <meshStandardMaterial color="#cfd8dc" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderWarningSign = ({ isGhost, castShadow }) => (
  <group position={[0.28, FLOOR_Y, -0.15]}>
    <mesh position={[0, 0.7, 0]} castShadow={castShadow}>
      <boxGeometry args={[0.05, 1.35, 0.05]} />
      <meshStandardMaterial color="#546e7a" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 1.25, 0.04]} castShadow={castShadow}>
      <boxGeometry args={[0.42, 0.55, 0.04]} />
      <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
    </mesh>
    <mesh position={[0, 1.32, 0.07]}>
      <boxGeometry args={[0.22, 0.16, 0.02]} />
      <meshStandardMaterial color="#e53935" {...ghostProps(isGhost)} />
    </mesh>
  </group>
);

const renderRoad = ({ isGhost, castShadow }) => (
  <group>
    <RoadSurface
      position={[MAIN_ROAD.x, 0.05, MAIN_ROAD.z]}
      args={[MAIN_ROAD.w, 0.05, MAIN_ROAD.d]}
      isGhost={isGhost}
      castShadow={castShadow}
    />
    <RoadSurface
      position={[DRIVE.x, 0.055, DRIVE.z]}
      args={[DRIVE.w, 0.045, DRIVE.d]}
      isGhost={isGhost}
      castShadow={castShadow}
    />
    {[-2.8, -1.2, 0.4, 2.0, 3.4].map((z) => (
      <mesh key={`lane-${z}`} position={[MAIN_ROAD.x, 0.09, z]}>
        <boxGeometry args={[0.1, 0.012, 0.7]} />
        <meshStandardMaterial color="#fafafa" {...ghostProps(isGhost)} />
      </mesh>
    ))}
  </group>
);

const getPlazaSolidColliders = (sx, sy, sz) => (
  <>
    <WallCollider
      args={[(HOTEL.w / 2) * sx, (HOTEL.h / 2) * sy, (HOTEL.d / 2) * sz]}
      position={[HOTEL.x * sx, colliderY(FLOOR_Y + HOTEL.h / 2) * sy, HOTEL.z * sz]}
    />
    {HEDGE.map((hedge) => (
      <WallCollider
        key={`hedge-col-${hedge.z}`}
        args={[(hedge.w / 2) * sx, 0.7 * sy, (hedge.d / 2) * sz]}
        position={[hedge.x * sx, colliderY(FLOOR_Y + 0.7) * sy, hedge.z * sz]}
      />
    ))}
    <WallCollider args={[0.1 * sx, 0.42 * sy, 0.1 * sz]} position={[BOLLARD.x * sx, colliderY(FLOOR_Y + 0.42) * sy, BOLLARD.z * sz]} />
    <WallCollider args={[0.06 * sx, 1.3 * sy, 0.06 * sz]} position={[LAMP.x * sx, colliderY(FLOOR_Y + 1.3) * sy, LAMP.z * sz]} />
  </>
);

/**
 * ホテルの車出入口。止まれは車道の歩道寄り。生垣と看板は歩道の歩行者側。
 */
export const renderPlazaLayout = ({
  isGhost, meshPosition, meshRotation, handlers, castShadow, isBuilding, nightFactor,
}) => (
  <group position={meshPosition} rotation={meshRotation} {...interactionProps(handlers)}>
    {renderHotel({ isGhost, castShadow })}
    {renderRoad({ isGhost, castShadow })}
    <WalkFloor
      args={[SIDEWALK.w, 0.1, SIDEWALK.d]}
      position={[SIDEWALK.x, FLOOR_Y, SIDEWALK.z]}
      isGhost={isGhost}
      castShadow={castShadow}
      color={TILE}
    />
    {[-3.3, -2.7, -2.1, -1.5, -0.9, -0.3, 0.3, 0.9, 1.5, 2.1, 2.7, 3.3].map((z) => (
      <mesh key={`tactile-${z}`} position={[0.55, 0.16, z]}>
        <boxGeometry args={[0.36, 0.015, 0.42]} />
        <meshStandardMaterial color="#f9a825" {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {[-1.6, 1.2, 2.8].map((z) => (
      <mesh key={`seam-bush-${z}`} position={[2.35, FLOOR_Y + 0.18, z]} castShadow={castShadow}>
        <sphereGeometry args={[0.28, 8, 6]} />
        <meshStandardMaterial color="#43a047" roughness={0.9} {...ghostProps(isGhost)} />
      </mesh>
    ))}
    {renderHedge({ isGhost, castShadow })}
    {renderStopMark({ isGhost })}
    {renderBollard({ isGhost, castShadow })}
    {renderStreetLamp({ isGhost, castShadow })}
    {renderWarningSign({ isGhost, castShadow })}

    {!isGhost && !isBuilding && (
      <pointLight position={[0.2, 2.4, 0.4]} distance={11} intensity={0.28 + nightFactor * 0.5} color={PALETTE.lampEmissive} />
    )}
  </group>
);

export const PLAZA_SHAPE_IDS = ['plaza_layout'];

export const isPlazaShape = (shape) => PLAZA_SHAPE_IDS.includes(shape);

export const getPlazaMeshPosition = (shape) => (
  PLAZA_SHAPE_IDS.includes(shape) ? [0, -0.24, 0] : [0, 0, 0]
);

export const getPlazaWalkColliders = (shape, sx, sy, sz) => {
  if (shape === 'plaza_layout') {
    return (
      <>
        <CuboidCollider
          args={[2.2 * sx, 0.05, 1.2 * sz]}
          position={[0, colliderY(-0.02) * sy, -4.15 * sz]}
          rotation={[0.22, 0, 0]}
        />
        {buildPlazaSideColliders(sx, sy, sz)}
        <CuboidCollider
          args={[(DRIVE.w / 2) * sx, 0.03, (DRIVE.d / 2) * sz]}
          position={[DRIVE.x * sx, colliderY(0.055) * sy, DRIVE.z * sz]}
        />
        <CuboidCollider
          args={[(SIDEWALK.w / 2) * sx, 0.04, (SIDEWALK.d / 2) * sz]}
          position={[SIDEWALK.x * sx, colliderY(FLOOR_Y) * sy - 0.015 * sy, SIDEWALK.z * sz]}
        />
        <CuboidCollider
          args={[(MAIN_ROAD.w / 2) * sx, 0.03, (MAIN_ROAD.d / 2) * sz]}
          position={[MAIN_ROAD.x * sx, colliderY(0.05) * sy, MAIN_ROAD.z * sz]}
        />
        {getPlazaSolidColliders(sx, sy, sz)}
      </>
    );
  }
  return null;
};

export const getPlazaCollider = (shape, sx, sy, sz) => getPlazaWalkColliders(shape, sx, sy, sz);
