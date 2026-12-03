import {
  BUG_RESOLVE_RADIUS,
  getPlanFailMessage,
  normalizePlanId,
} from '../constants/barrierData';
import {
  countShapesNear,
  countShapesNearByScale,
  getBlocksNear,
  getDetourNodeProgress,
  getRadiusByScale,
  hasDetourPathByScale,
  hasFerryRoute,
  hasShapeNearByScale,
} from './barrierValidation';
import { findBugById } from './bugIds';
import { getWorkshopPlan } from '../constants/workshopChallenges';
import { JOKER_PLAN_ID, getJokerRequiredBlocks } from './jokerPlan';

const blockMatchesNeed = (block, need) => {
  if (block?.shape !== need.shape) return false;
  if (need.poleAxis === 'horizontal') return block.poleAxis === 'horizontal';
  if (need.poleAxis === 'vertical') return block.poleAxis !== 'horizontal';
  return true;
};

const countBuildNeed = (blocks, need) => blocks.filter((block) => blockMatchesNeed(block, need)).length;

const workshopBuildProgress = (bug, placedBlocks) => {
  const plan = getWorkshopPlan(bug?.sourceAnnotationId, normalizePlanId(bug?.chosenPlan));
  if (!Array.isArray(plan?.build) || plan.build.length === 0) return null;
  const radius = getRadiusByScale(bug.scale ?? 'point', BUG_RESOLVE_RADIUS);
  const near = getBlocksNear(bug.pos, placedBlocks, radius);
  return plan.build.map((need) => ({
    name: need.name,
    current: countBuildNeed(near, need),
    required: need.count,
  }));
};

const requirementByScale = {
  point: { hardFixCount: 1, maintenancePathCount: 2, signPathCount: 1, careBenchCount: 1, careLightCount: 1 },
  line: { hardFixCount: 2, maintenancePathCount: 4, signPathCount: 2, careBenchCount: 1, careLightCount: 2 },
  area: { hardFixCount: 3, maintenancePathCount: 5, signPathCount: 3, careBenchCount: 2, careLightCount: 2 },
};

export const getResolutionProgress = (bug, placedBlocks = [], context = {}) => {
  if (!bug?.chosenPlan || !Array.isArray(bug.pos)) return [];
  const plan = normalizePlanId(bug.chosenPlan);
  const workshopProgress = workshopBuildProgress(bug, placedBlocks);
  if (workshopProgress) return workshopProgress;
  const scale = bug.scale ?? 'point';
  const req = requirementByScale[scale] ?? requirementByScale.point;
  const radius = getRadiusByScale(scale, BUG_RESOLVE_RADIUS);
  const count = (shapes) => countShapesNear(bug.pos, placedBlocks, shapes, radius);

  if (plan === JOKER_PLAN_ID) {
    return [{
      name: 'ブロック',
      current: getBlocksNear(bug.pos, placedBlocks, radius).length,
      required: getJokerRequiredBlocks(context.jokerBudgetCost),
    }];
  }
  if (plan === 'lighting') {
    return [{ name: '街灯', current: count(['light_pole']), required: req.careLightCount }];
  }
  if (plan === 'hard_fix') {
    return [{ name: '段差の解消', current: count(['slope', 'half']), required: req.hardFixCount }];
  }
  if (plan === 'detour_path') {
    const detour = getDetourNodeProgress(bug.pos, placedBlocks, radius, scale);
    return [{ name: '歩道', current: detour.current, required: detour.required }];
  }
  if (plan === 'maintenance') {
    return [
      { name: 'ベンチ', current: count(['bench']), required: req.careBenchCount },
      { name: '歩道', current: count(['path']), required: req.maintenancePathCount },
    ];
  }
  if (plan === 'sign_info') {
    return [{ name: '案内看板', current: count(['sign_post']), required: 1 }];
  }
  if (plan === 'care_point') {
    return [
      { name: 'ベンチ', current: count(['bench']), required: req.careBenchCount },
      { name: '街灯', current: count(['light_pole']), required: req.careLightCount },
    ];
  }
  if (plan === 'mobility_support') {
    return [
      { name: 'ベンチ', current: count(['bench']), required: req.careBenchCount },
      { name: '歩道', current: count(['path']), required: req.signPathCount },
    ];
  }
  return [];
};

export const evaluateBugResolution = (bug, placedBlocks = [], context = {}) => {
  if (!bug) {
    return { ok: false, message: '不満データが見つかりません。' };
  }
  if (!Array.isArray(bug.pos) || bug.pos.length < 3) {
    return { ok: false, message: '不満の位置データが壊れています。別の不満を選んでください。' };
  }
  if (!bug.chosenPlan) {
    return { ok: false, message: '解決プランを選択してからDIYを開始してください。' };
  }

  const plan = normalizePlanId(bug.chosenPlan);
  const workshopProgress = workshopBuildProgress(bug, placedBlocks);
  if (workshopProgress) {
    const workshop = getWorkshopPlan(bug.sourceAnnotationId, plan);
    if (workshopProgress.every((item) => item.current >= item.required)) {
      return { ok: true, message: 'この不満は解決しました。', planId: plan };
    }
    return {
      ok: false,
      message: workshop?.clearText ?? 'まだ条件を満たしていません。',
      planId: plan,
    };
  }
  const scale = bug.scale ?? 'point';
  let ok = false;
  const req = requirementByScale[scale] ?? requirementByScale.point;

  if (plan === JOKER_PLAN_ID) {
    // 独自案は形の縛りがないため、地点の近くに一定数の配置があれば実施とみなす
    const required = getJokerRequiredBlocks(context.jokerBudgetCost);
    const placedNear = getBlocksNear(
      bug.pos,
      placedBlocks,
      getRadiusByScale(scale, BUG_RESOLVE_RADIUS),
    ).length;
    if (placedNear >= required) {
      return { ok: true, message: '独自案を実施しました。', planId: plan };
    }
    return {
      ok: false,
      message: `独自案の実施には、この地点の近くにブロックが ${required} 個以上必要です（現在 ${placedNear} 個）。`,
      planId: plan,
    };
  }

  if (plan === 'lighting') {
    ok = hasShapeNearByScale(bug.pos, placedBlocks, ['light_pole'], scale, BUG_RESOLVE_RADIUS, req.careLightCount);
  } else if (plan === 'hard_fix') {
    ok = hasShapeNearByScale(bug.pos, placedBlocks, ['slope', 'half'], scale, BUG_RESOLVE_RADIUS, req.hardFixCount);
  } else if (plan === 'detour_path') {
    ok = hasDetourPathByScale(bug.pos, placedBlocks, scale, BUG_RESOLVE_RADIUS);
  } else if (plan === 'transit_link') {
    ok = hasFerryRoute(
      bug,
      placedBlocks,
      context.ferryRoutes ?? [],
      context.islandChunks ?? [],
      BUG_RESOLVE_RADIUS,
    );
  } else if (plan === 'mobility_support') {
    const hasBench = hasShapeNearByScale(bug.pos, placedBlocks, ['bench'], scale, BUG_RESOLVE_RADIUS, req.careBenchCount);
    const pathCount = countShapesNearByScale(bug.pos, placedBlocks, ['path'], scale, BUG_RESOLVE_RADIUS);
    ok = hasBench && pathCount >= req.signPathCount;
  } else if (plan === 'maintenance') {
    const hasBench = hasShapeNearByScale(bug.pos, placedBlocks, ['bench'], scale, BUG_RESOLVE_RADIUS, req.careBenchCount);
    const pathCount = countShapesNearByScale(bug.pos, placedBlocks, ['path'], scale, BUG_RESOLVE_RADIUS);
    ok = hasBench && pathCount >= req.maintenancePathCount;
  } else if (plan === 'sign_info') {
    const hasSign = hasShapeNearByScale(bug.pos, placedBlocks, ['sign_post'], scale, BUG_RESOLVE_RADIUS, 1);
    const hasBench = hasShapeNearByScale(bug.pos, placedBlocks, ['bench'], scale, BUG_RESOLVE_RADIUS, req.careBenchCount);
    const pathCount = countShapesNearByScale(bug.pos, placedBlocks, ['path'], scale, BUG_RESOLVE_RADIUS);
    ok = hasSign || (hasBench && pathCount >= req.signPathCount);
  } else if (plan === 'care_point') {
    const hasBench = hasShapeNearByScale(bug.pos, placedBlocks, ['bench'], scale, BUG_RESOLVE_RADIUS, req.careBenchCount);
    const hasLight = hasShapeNearByScale(bug.pos, placedBlocks, ['light_pole'], scale, BUG_RESOLVE_RADIUS, req.careLightCount);
    ok = hasBench && hasLight;
  }

  if (ok) {
    return { ok: true, message: 'この不満は解決しました。', planId: plan };
  }
  return { ok: false, message: getPlanFailMessage(plan, scale), planId: plan };
};

export const evaluateActiveBuildResolution = (
  buildMode,
  bugs = [],
  placedBlocks = [],
  context = {},
) => {
  if (!buildMode || buildMode === 'free') return null;
  const bug = findBugById(bugs, buildMode);
  if (!bug) {
    return { ok: false, message: '不満データが見つかりません。建築対象が消えています。' };
  }
  const chosenPlan = bug.chosenPlan || context.chosenPlan || null;
  const bugForEval = chosenPlan && chosenPlan !== bug.chosenPlan
    ? { ...bug, chosenPlan }
    : bug;
  return evaluateBugResolution(bugForEval, placedBlocks, context);
};
