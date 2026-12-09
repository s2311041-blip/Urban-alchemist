import { DEFAULT_NATURE_COLORS } from '../../constants/natureData'
import { DEFAULT_AGRI_COLORS } from '../../constants/agriData'
import { DEFAULT_HOVERBOARD_COLOR } from '../../constants/hoverboardData'
import { DEFAULT_TERRAIN_COLORS } from '../../constants/terrainData'
import { DEFAULT_WORLD_TIME } from '../../constants/worldTimeConfig'
import { withWorkshopDaytime } from '../../constants/workshopMode'
import { DEFAULT_FARMING_PROGRESS } from '../../constants/farmingProgressData'
import { DEFAULT_ECONOMY, normalizePostStats } from '../../constants/economyData'
import { syncFerryRoutesForBlocks } from '../helpers/syncFerryRoutes'
import {
  applyWorkshopNarrative,
  createWorkshopIslandState,
  hasCurrentWorkshopPosts,
  WORKSHOP_SEED_VERSION,
} from '../helpers/workshopIslandSeed'
import {
  loadFavorites,
} from '../helpers/saveSchema'
import { createDefaultPlacedBlocks } from '../../utils/placePresets'
import { normalizeCompetition } from '../../constants/competitionData'
import { DEFAULT_ISLAND_SATISFACTION } from '../../constants/satisfactionAttributes'

/** 路地の道のど真ん中に立てていた鉄柱。課題の中身を表していないので外す。 */
/** 旧水辺プリセットが車道側に置いていたベンチ。景色のベンチはメッシュ側にある。 */
const isLegacyWaterfrontBench = (block) => (
  block?.presetLocked
  && block?.presetArchetype === 'waterfront'
  && block?.shape === 'bench'
);

const isLegacyLaneIronMarker = (block) => (
  block?.presetLocked
  && block?.presetArchetype === 'lane'
  && block?.shape === 'block'
  && block?.material === 'iron'
  && block?.presetNeedType === 'S'
);

/** 幹線道路プリセットに残っていた歩道板。景色の歩道はメッシュ側にあり、クリア判定に数えられていた。 */
const isLegacyRoadPath = (block) => (
  block?.presetLocked
  && block?.presetArchetype === 'road'
  && block?.shape === 'path'
);

/** 駅前の左右に敷いていた低い歩道。床との段差になるので、保存済み配置からも外す。 */
const isLegacyPlazaSidePath = (block) => (
  block?.presetLocked
  && block?.presetArchetype === 'plaza'
  && block?.shape === 'path'
  && Math.abs((block.scale?.[0] ?? 0) - 2.2) < 0.05
  && Math.abs((block.scale?.[2] ?? 0) - 7) < 0.05
);

export const createInitialState = (savedData) => {
  const workshopSeed = createWorkshopIslandState();
  // バージョン番号だけでは、1件だけ残ったセーブを誤って現行版と扱う。
  // 4件のデモ投稿IDが揃っているときだけ進行状況を維持する。
  const hasCurrentWorkshopSeed = hasCurrentWorkshopPosts(savedData);
  const islandChunks = hasCurrentWorkshopSeed
    ? (savedData?.islandChunks || workshopSeed.islandChunks)
    : workshopSeed.islandChunks;
  let placedBlocks = hasCurrentWorkshopSeed ? (savedData?.placedBlocks || []) : workshopSeed.placedBlocks;
  if (Array.isArray(placedBlocks)) {
    placedBlocks = placedBlocks.filter((block) => (
      !isLegacyPlazaSidePath(block)
      && !isLegacyLaneIronMarker(block)
      && !isLegacyWaterfrontBench(block)
      && !isLegacyRoadPath(block)
    ));
  }
  if (Array.isArray(placedBlocks) && placedBlocks.length > 0) {
    const existingArchetypes = new Set(placedBlocks.map(b => b.presetArchetype).filter(Boolean));
    const defaultBlocks = createDefaultPlacedBlocks(islandChunks);
    const missingDefaults = defaultBlocks.filter(b => b.presetArchetype && !existingArchetypes.has(b.presetArchetype));
    if (missingDefaults.length > 0) {
      placedBlocks = [...placedBlocks, ...missingDefaults];
    }
  } else {
    placedBlocks = workshopSeed.placedBlocks;
  }
  const ferryRoutes = savedData?.ferryRoutes?.length
    ? savedData.ferryRoutes
    : syncFerryRoutesForBlocks(placedBlocks, islandChunks);

  return {
  // --- 状態変数 ---
    workshopSeedVersion: WORKSHOP_SEED_VERSION,
    bugs: (hasCurrentWorkshopSeed ? (savedData?.bugs || workshopSeed.bugs) : workshopSeed.bugs)
      ?.map(applyWorkshopNarrative),
    quests: (hasCurrentWorkshopSeed ? (savedData?.quests || workshopSeed.quests) : workshopSeed.quests)
      ?.map(applyWorkshopNarrative),
  islandChunks,
  activeBug: null,
  isReturning: false,
  expandingLevel: 0,
  expansionFocusTarget: null,
  questFocusTarget: null,
  activeRemoteHubId: savedData?.activeRemoteHubId ?? null,
  remoteExpansionLevel: savedData?.remoteExpansionLevel ?? 0,
  remoteIslandGeneration: savedData?.remoteIslandGeneration ?? 0,
  ferryRoutes,
  islandToast: null,
  avatarResetNonce: 0,
  isQuestBoardOpen: false,
  placingQuest: null,
  placingPresetArchetype: null,
  isARMode: false,
  arEditTarget: null,
  viewMode: 'tps',
  buildMode: null,
  selectedShape: 'block',
  selectedMaterial: 'stone',
  selectedGlassColor: '#E1F5FE',
  blockRotation: 0,
  poleAxis: 'vertical',
  selectedNatureSpecies: null,
  selectedNatureColors: { ...DEFAULT_NATURE_COLORS },
  selectedAgriColors: { ...DEFAULT_AGRI_COLORS },
  selectedTerrainColors: { ...DEFAULT_TERRAIN_COLORS },
  selectedHoverboardColor: savedData?.selectedHoverboardColor ?? DEFAULT_HOVERBOARD_COLOR,
  placedBlocks,
  hoverPosition: null,
  isHoverboarding: false,
  currentHoverboardStationId: null,
  selectedScale: [1, 1, 1],
  gridSnapping: true,
  hoveredDeleteBlockId: null,
  selectedEditBlockId: null,
  hoveredEditBlockId: null,
  isTransforming: false,
  isEditingInStudio: false,
  isDesigningInStudio: false,
  isAdjustingSize: false,
  studioScale: [1, 1, 1],
  studioMaterial: 'stone',
  studioShape: 'block',
  studioPositionOffset: [0, 0, 0],
  studioStartScale: [1, 1, 1],
  diagonalFirstPoint: null,
  hoveredAnchor: null,
  recentBlocks: [],
  diagonalGuidePos: null,
  customDiagonalPoints: null,
  isDesigningDiagonal: true,
  lastDiagonalPoints: null,
  recentDiagonals: savedData?.recentDiagonals || [],
  undoStack: [],
  redoStack: [],
  areaFirstPoint: null,
  areaHeightOffset: 0,
  selectedAreaBlocks: null,
  clipboardBlocks: [],
  areaAction: null,
  signTextPrompt: null,
  favorites: loadFavorites(),
  worldTime: withWorkshopDaytime(savedData?.worldTime || { ...DEFAULT_WORLD_TIME }),
  pauseTimeInBuildMode: savedData?.pauseTimeInBuildMode ?? true,
  farmingProgress: savedData?.farmingProgress || { ...DEFAULT_FARMING_PROGRESS },
  economy: savedData?.economy || { ...DEFAULT_ECONOMY },
  postStats: normalizePostStats(savedData?.postStats),
  narrativeFeedback: null,
  buildFinishError: null,
  buildSession: null,
  competition: normalizeCompetition(savedData?.competition),
  interactionMode: null,
  interactionHint: null,
  mapPlayerPos: [0, 0],
  mapBoatPos: null,
  mapHeading: 0,
  ferryTransitionUntil: 0,
  goodSpots: savedData?.goodSpots || [],
  isGoodSpotBookOpen: false,
  isWorldMapOpen: false,

  islandSatisfaction: savedData?.islandSatisfaction ?? DEFAULT_ISLAND_SATISFACTION,
  remainingBudget: savedData?.remainingBudget ?? 100,
  questDecisions: savedData?.questDecisions ?? {},

  tutorialSeen: savedData?.tutorialSeen ?? false,
  controlsTutorialSeen: savedData?.controlsTutorialSeen ?? false,
  signTapHintSeen: savedData?.signTapHintSeen ?? false,

  };
};
