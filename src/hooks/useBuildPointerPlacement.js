import { useCallback, useRef } from 'react';
import { isTerrainShape, normalizeTerrainShape } from '../constants/terrainData';
import { getIslandTopYAt, snapTerrainPosition } from '../utils/terrainPlacement';
import { useGameStore } from '../store/useGameStore';
import { snapManualQuestPosition } from '../store/helpers/questLifecycle';
import { commitQuestPlacement } from '../store/helpers/questPlacement';
import { setTimedToast } from '../store/helpers/uiFeedback';
import { findClosestBlock } from '../store/helpers/blockProtection';
import { findLayoutGroundAt } from '../utils/placeLayoutPointer';
import { stackedHorizontalPoleY, verticalPoleOnSurfaceY } from '../utils/placement/poleStack';

const nearestCellCenter = (value, gridSize) => (
  Math.round((value - gridSize / 2) / gridSize) * gridSize + gridSize / 2
);

const findPoleNode = (object) => {
  let node = object;
  while (node) {
    if (node.userData?.blockShape === 'pole') return node;
    node = node.parent;
  }
  return null;
};

/** 横の丸柱は「置いたマスから向いている隣のマス」まで届く。カーソルがその区間に入る起点を選ぶ。 */
const snapPoleXZ = (x, z, rotation, poleAxis, gridSize) => {
  let snapX = nearestCellCenter(x, gridSize);
  let snapZ = nearestCellCenter(z, gridSize);
  if (poleAxis !== 'horizontal') return [snapX, snapZ];
  const quarter = ((Math.round((rotation || 0) / 90) % 4) + 4) % 4;
  const dirX = [0, 1, 0, -1][quarter];
  const dirZ = [1, 0, -1, 0][quarter];
  const covers = (anchor, value, dir) => {
    const end = anchor + dir * gridSize;
    const min = Math.min(anchor, end) - 0.001;
    const max = Math.max(anchor, end) + 0.001;
    return value >= min && value <= max;
  };
  if (dirX !== 0) {
    const base = snapX;
    snapX = [base, base - dirX * gridSize].find((anchor) => covers(anchor, x, dirX)) ?? base;
  }
  if (dirZ !== 0) {
    const base = snapZ;
    snapZ = [base, base - dirZ * gridSize].find((anchor) => covers(anchor, z, dirZ)) ?? base;
  }
  return [snapX, snapZ];
};

/**
 * 建築・クエスト配置時の地面クリック / ポインタ移動（ホバー位置・消去/編集ターゲット）
 */
export function useBuildPointerPlacement() {
  const lastPointerMoveMsRef = useRef(0);

  const setHoveredIdsSafely = useCallback((deleteId, editId) => {
    const current = useGameStore.getState();
    if (current.hoveredDeleteBlockId !== deleteId) {
      current.setHoveredDeleteBlockId(deleteId);
    }
    if (current.hoveredEditBlockId !== editId) {
      current.setHoveredEditBlockId(editId);
    }
  }, []);

  const handleGroundClick = useCallback((e) => {
    const current = useGameStore.getState();
    if (current.selectedShape === 'diagonal' && current.isDesigningDiagonal) return;

    if (current.placingPresetArchetype) {
      e.stopPropagation();
      return;
    }

    if (current.placingQuest && !current.buildMode) {
      e.stopPropagation();
      return;
    } else if (current.buildMode) {
      e.stopPropagation();
      if (current.selectedShape === 'edit' && current.selectedEditBlockId) {
        current.finishEditingInStudio();
      }
    }
  }, []);

  const handleGroundDoubleClick = useCallback((e) => {
    e.stopPropagation();
    const current = useGameStore.getState();
    if (current.placingPresetArchetype) {
      if (current.hoverPosition) {
        current.commitPlacingPreset(current.hoverPosition);
      } else {
        setTimedToast({
          set: useGameStore.setState,
          get: useGameStore.getState,
          message: '島の上を選んでからダブルクリックしてください。',
          durationMs: 2200,
        });
      }
      return;
    }
    if (current.placingQuest && !current.buildMode) {
      const questPos = current.hoverPosition
        ?? snapManualQuestPosition(e.point, current.islandChunks);
      commitQuestPlacement(questPos, {
        getState: useGameStore.getState,
        setState: useGameStore.setState,
      });
      return;
    }
    if (current.buildMode && current.hoverPosition) {
      if (current.selectedShape === 'diagonal' && current.isDesigningDiagonal) return;
      if (current.selectedShape === 'edit') return;
      if (current.isAdjustingSize) {
        if (!current.previewFixedPos) {
          current.setPreviewFixedPos(current.hoverPosition);
        } else {
          current.placeBlockAtHover(current.previewFixedPos);
          current.setIsAdjustingSize(false);
        }
        return;
      }
      current.placeBlockAtHover(current.hoverPosition);
    }
  }, []);

  const handlePointerMove = useCallback((e, normal = null, options = {}) => {
    const current = useGameStore.getState();
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!options.force && now - lastPointerMoveMsRef.current < 16) return;
    lastPointerMoveMsRef.current = now;

    if (current.isTransforming) return;
    if (!current.buildMode && !current.placingQuest && !current.placingPresetArchetype) return;

    e.stopPropagation();

    if (current.placingPresetArchetype) {
      const presetPos = snapManualQuestPosition(e.point, current.islandChunks);
      if (!presetPos) {
        if (current.hoverPosition) current.setHoverPosition(null);
        return;
      }
      const prevHover = current.hoverPosition;
      const hoverChanged = !prevHover
        || Math.abs(prevHover[0] - presetPos[0]) > 0.001
        || Math.abs(prevHover[1] - presetPos[1]) > 0.001
        || Math.abs(prevHover[2] - presetPos[2]) > 0.001;
      if (hoverChanged) current.setHoverPosition(presetPos);
      return;
    }

    if (current.placingQuest) {
      const questPos = snapManualQuestPosition(e.point, current.islandChunks);
      if (!questPos) {
        if (current.hoverPosition) current.setHoverPosition(null);
        return;
      }
      const prevHover = current.hoverPosition;
      const hoverChanged = !prevHover
        || Math.abs(prevHover[0] - questPos[0]) > 0.001
        || Math.abs(prevHover[1] - questPos[1]) > 0.001
        || Math.abs(prevHover[2] - questPos[2]) > 0.001;
      if (hoverChanged) current.setHoverPosition(questPos);
      return;
    }
    const gridSize = 0.5;
    const point = e.point.clone();
    const placingPole = current.selectedShape === 'pole';
    const hitPole = findPoleNode(e.object);
    const stackingOnPole = Boolean(
      hitPole?.userData?.blockPos
      && !placingPole
      && current.selectedShape !== 'eraser'
      && current.selectedShape !== 'edit'
      && current.selectedShape !== 'area_select',
    );
    const isTallTree = current.selectedShape === 'street_tree' || current.selectedShape === 'canopy_tree';
    if (normal && !placingPole && !stackingOnPole) {
      if (current.selectedShape !== 'eraser' && current.selectedShape !== 'edit') {
        const lift = isTallTree ? 0.08 : (0.25 * current.selectedScale[1]);
        point.add(normal.clone().multiplyScalar(lift));
      } else {
        point.sub(normal.clone().multiplyScalar(0.25 * 1.0));
      }
    }

    let finalPos = [point.x, point.y, point.z];
    const terrainSelected = isTerrainShape(current.selectedShape);
    const terrainShape = terrainSelected ? normalizeTerrainShape(current.selectedShape) : null;
    const sandSeaPlaceMode = current.selectedMaterial === 'sand'
      && !terrainSelected
      && current.selectedShape !== 'ferry_dock'
      && current.selectedShape !== 'hoverboard_station'
      && current.selectedShape !== 'edit'
      && current.selectedShape !== 'eraser'
      && current.selectedShape !== 'area_select';

    {
      const [poleSnapX, poleSnapZ] = placingPole
        ? snapPoleXZ(point.x, point.z, current.blockRotation, current.poleAxis, gridSize)
        : [null, null];
      const snapX = placingPole
        ? poleSnapX
        : Math.floor(point.x / gridSize) * gridSize + (gridSize / 2);
      const snapY = Math.floor(point.y / gridSize) * gridSize + (gridSize / 2);
      const snapZ = placingPole
        ? poleSnapZ
        : Math.floor(point.z / gridSize) * gridSize + (gridSize / 2);

      if (terrainSelected) {
        finalPos = snapTerrainPosition(terrainShape, current.selectedScale, snapX, snapZ, current.islandChunks);
      } else if (current.selectedShape === 'ferry_dock') {
        const topY = getIslandTopYAt(snapX, snapZ, current.islandChunks);
        finalPos = [snapX, topY + 0.25, snapZ];
      } else if (isTallTree) {
        const topY = getIslandTopYAt(snapX, snapZ, current.islandChunks);
        const sy = Number.isFinite(current.selectedScale?.[1]) ? current.selectedScale[1] : 1;
        const treeBottomLocal = current.selectedShape === 'canopy_tree' ? -0.27 : -0.21;
        const y = Number((topY - treeBottomLocal * sy + 0.01).toFixed(3));
        finalPos = [snapX, y, snapZ];
      } else if (stackingOnPole) {
        const polePos = hitPole.userData.blockPos;
        const sy = Number.isFinite(current.selectedScale?.[1]) ? current.selectedScale[1] : 1;
        const poleScaleY = Number.isFinite(hitPole.userData.blockScale?.[1]) ? hitPole.userData.blockScale[1] : 1;
        const supportTop = hitPole.userData.poleAxis === 'horizontal'
          ? polePos[1] - 0.15 * poleScaleY
          : polePos[1] + 0.25 * poleScaleY;
        finalPos = [
          nearestCellCenter(e.point.x, gridSize),
          supportTop + (0.25 * sy),
          nearestCellCenter(e.point.z, gridSize),
        ];
      } else if (hitPole?.userData?.blockPos && current.poleAxis === 'horizontal') {
        const polePos = hitPole.userData.blockPos;
        if (hitPole.userData.poleAxis === 'horizontal') {
          const poleScaleY = Number.isFinite(hitPole.userData.blockScale?.[1]) ? hitPole.userData.blockScale[1] : 1;
          const sy = Number.isFinite(current.selectedScale?.[1]) ? current.selectedScale[1] : 1;
          finalPos = [snapX, stackedHorizontalPoleY(polePos[1], poleScaleY, sy), snapZ];
        } else {
          finalPos = [snapX, polePos[1], snapZ];
        }
      } else if (placingPole && current.poleAxis !== 'horizontal') {
        const ground = findLayoutGroundAt({ x: snapX, z: snapZ }, current.placedBlocks);
        if (!ground) {
          if (current.hoverPosition) current.setHoverPosition(null);
          return;
        }
        const sy = Number.isFinite(current.selectedScale?.[1]) ? current.selectedScale[1] : 1;
        finalPos = [snapX, verticalPoleOnSurfaceY(ground.y, sy), snapZ];
      } else if (options.onLayoutSurface || (normal && normal.y > 0.5)) {
        // レイアウト形状（プリセット）の上、または既存ブロックの上面に乗せる場合はYスナップを無効化し、表面にピッタリ沿わせる
        // これにより、高さが半端なプリセット上でもブロックが浮かず、さらにその上に積む時も綺麗に重なる
        // 浮動小数点誤差を防ぐため、100分の1ミリ単位で丸める
        const bottomY = Math.round(e.point.y * 1000) / 1000;
        const scaleY = Number.isFinite(current.selectedScale?.[1]) ? current.selectedScale[1] : 1;
        const footDrop = current.selectedShape === 'bench' ? 0.425 : 0.25;
        finalPos = [snapX, bottomY + footDrop * scaleY, snapZ];
      } else {
        const minY = (current.selectedShape === 'path' || current.selectedShape === 'rail') ? 0.01 : (0.25 * (current.selectedShape === 'eraser' || current.selectedShape === 'edit' ? 1.0 : current.selectedScale[1]));
        finalPos = [snapX, sandSeaPlaceMode ? snapY : Math.max(minY, snapY), snapZ];
      }
    }

    const prevHover = current.hoverPosition;
    const hoverChanged = !prevHover
      || Math.abs(prevHover[0] - finalPos[0]) > 0.001
      || Math.abs(prevHover[1] - finalPos[1]) > 0.001
      || Math.abs(prevHover[2] - finalPos[2]) > 0.001;
    if (hoverChanged) {
      current.setHoverPosition(finalPos);
    }

    if (current.selectedEditBlockId) {
      setHoveredIdsSafely(null, null);
    } else if (current.selectedShape === 'eraser') {
      const closestBlock = findClosestBlock({
        blocks: current.placedBlocks,
        targetPos: finalPos,
        maxDist: 1.0,
        allowLocked: false,
      });
      setHoveredIdsSafely(closestBlock ? closestBlock.id : null, null);
    } else if (current.selectedShape === 'edit') {
      let closestBlock = null;
      let minDist = 1.0;
      current.placedBlocks.forEach((b) => {
        const dist = Math.sqrt(
          (b.pos[0] - finalPos[0]) ** 2
          + (b.pos[1] - finalPos[1]) ** 2
          + (b.pos[2] - finalPos[2]) ** 2,
        );
        if (dist < minDist) {
          minDist = dist;
          closestBlock = b;
        }
      });
      setHoveredIdsSafely(null, closestBlock ? closestBlock.id : null);
    } else {
      setHoveredIdsSafely(null, null);
    }
  }, [setHoveredIdsSafely]);

  return {
    handleGroundClick,
    handleGroundDoubleClick,
    handlePointerMove,
  };
}
