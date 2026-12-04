import React, { useMemo } from 'react';
import { getPlanHint } from '../../../constants/barrierData';
import { getPlanContextLabel } from '../../../constants/planContextLabels';
import { getPlanRepairScale } from '../../../constants/improvementConstraints';
import { getWorkshopPlan } from '../../../constants/workshopChallenges';
import { evaluateActiveBuildResolution, getResolutionProgress } from '../../../utils/barrierActions';
import { findBugById } from '../../../utils/bugIds';
import { getPlanBudgetCost } from '../../../utils/planSatisfaction';
import { JOKER_PLAN_ID, getJokerRequiredBlocks } from '../../../utils/jokerPlan';
import { useGameStore } from '../../../store/useGameStore';

/** 不満解決建築: 画面上部の条件・予算バナー */
export const BuildResolutionBanner = () => {
  const buildMode = useGameStore((s) => s.buildMode);
  const bugs = useGameStore((s) => s.bugs);
  const placedBlocks = useGameStore((s) => s.placedBlocks);
  const islandChunks = useGameStore((s) => s.islandChunks);
  const ferryRoutes = useGameStore((s) => s.ferryRoutes);
  const buildFinishError = useGameStore((s) => s.buildFinishError);
  const buildSession = useGameStore((s) => s.buildSession);
  const questDecisions = useGameStore((s) => s.questDecisions);

  const activeBuildBug = useMemo(
    () => (buildMode && buildMode !== 'free' ? findBugById(bugs, buildMode) : null),
    [buildMode, bugs],
  );
  const activeBuildPlan = activeBuildBug?.chosenPlan || buildSession?.plan || null;
  const bugForCheck = activeBuildBug && activeBuildPlan
    ? { ...activeBuildBug, chosenPlan: activeBuildPlan }
    : activeBuildBug;
  const buildCheck = useMemo(
    () => (buildMode && buildMode !== 'free'
      ? evaluateActiveBuildResolution(buildMode, bugs, placedBlocks, {
        islandChunks,
        ferryRoutes,
        jokerBudgetCost: buildSession?.jokerBudgetCost,
        chosenPlan: buildSession?.plan,
      })
      : null),
    [buildMode, bugs, buildSession?.jokerBudgetCost, buildSession?.plan, ferryRoutes, islandChunks, placedBlocks],
  );
  const progress = useMemo(
    () => (bugForCheck
      ? getResolutionProgress(bugForCheck, placedBlocks, { jokerBudgetCost: buildSession?.jokerBudgetCost })
      : []),
    [bugForCheck, buildSession?.jokerBudgetCost, placedBlocks],
  );

  if (!buildMode || buildMode === 'free' || !activeBuildBug) return null;

  const needType = activeBuildBug?.needType ?? 'P';
  const policyCost = buildSession?.jokerBudgetCost
    ?? getPlanBudgetCost(needType, buildSession?.plan, 'point', activeBuildBug?.sourceAnnotationId);
  const workshopPlan = getWorkshopPlan(activeBuildBug?.sourceAnnotationId, activeBuildPlan);
  const repair = getPlanRepairScale(buildSession?.plan, { jokerBudgetCost: buildSession?.jokerBudgetCost });
  const blockCap = Number.isFinite(buildSession?.maxBlocks)
    ? buildSession.maxBlocks
    : (workshopPlan?.maxBlocks ?? repair.maxBlocks);
  const decision = activeBuildBug?.sourceQuestId
    ? questDecisions?.[activeBuildBug.sourceQuestId]
    : null;
  const blocksPlaced = decision?.blocksPlaced ?? buildSession?.blockCount ?? 0;
  const deficit = progress.reduce((sum, item) => sum + Math.max(0, item.required - item.current), 0);
  const remaining = buildCheck?.ok ? 0 : Math.max(deficit, progress.length > 0 ? 1 : 0);
  const missionColor = buildCheck?.ok ? '#c8f7c5' : '#ffd180';
  const jokerRequired = activeBuildPlan === JOKER_PLAN_ID
    ? getJokerRequiredBlocks(buildSession?.jokerBudgetCost)
    : null;
  const hint = workshopPlan?.clearText
    ?? (jokerRequired != null
      ? `この場所の近くに、好きなブロックを${jokerRequired}個以上置いてください。`
      : activeBuildPlan
        ? getPlanHint(activeBuildPlan, activeBuildBug?.scale)
        : '先に不満画面で解決型を選択してください。');
  const planLabel = activeBuildPlan === JOKER_PLAN_ID
    ? '独自案'
    : getPlanContextLabel(needType, activeBuildPlan, activeBuildBug?.sourceAnnotationId);

  return (
    <div style={{
      position: 'absolute',
      top: '18px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 1200,
      width: 'min(580px, calc(100vw - 380px))',
      maxWidth: 'calc(100vw - 24px)',
      background: 'rgba(6, 16, 30, 0.92)',
      border: `1px solid ${buildCheck?.ok ? 'rgba(129, 199, 132, 0.6)' : 'rgba(255, 183, 77, 0.65)'}`,
      borderRadius: '14px',
      padding: '10px 12px',
      boxShadow: '0 10px 28px rgba(0,0,0,0.35)',
      color: '#eaf4ff',
      backdropFilter: 'blur(6px)',
      pointerEvents: 'none',
    }}
    >
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: 8,
        alignItems: 'center',
        marginBottom: 6,
        fontSize: 13,
        fontWeight: 800,
        color: missionColor,
      }}
      >
        <span>建築ミッション</span>
        <span>{buildCheck?.ok ? '条件達成' : `未完了（あと${remaining}個）`}</span>
      </div>
      {planLabel && (
        <div style={{ fontSize: 13, fontWeight: 800, color: '#fff8e1', lineHeight: 1.4, marginBottom: 4 }}>
          選択：{planLabel}
        </div>
      )}
      <div style={{ fontSize: 12, color: missionColor, lineHeight: 1.45, fontWeight: 700 }}>
        {hint}
        {progress.length > 0 && (
          <span>
            {' '}
            {progress.map((item) => `[ ${item.name} ${Math.min(item.current, item.required)} / ${item.required} 個 ]`).join(' ')}
          </span>
        )}
      </div>
      <div style={{
        marginTop: 8,
        paddingTop: 8,
        borderTop: '1px solid rgba(255,255,255,0.1)',
        fontSize: 12,
        color: '#eceff1',
        fontWeight: 700,
      }}
      >
        自由装飾を含めたブロック上限： {blocksPlaced} / {blockCap} 個（確定時コスト：{policyCost}）
      </div>
      {buildFinishError && (
        <div style={{
          fontSize: '11px',
          color: '#ffab91',
          marginTop: '5px',
          lineHeight: 1.35,
          fontWeight: 'bold',
        }}
        >
          完成できませんでした:
          {' '}
          {buildFinishError}
        </div>
      )}
    </div>
  );
};
