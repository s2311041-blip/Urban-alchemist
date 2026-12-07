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
  const missionColor = buildCheck?.ok ? '#c8f7c5' : '#ffd180';
  const jokerRequired = activeBuildPlan === JOKER_PLAN_ID
    ? getJokerRequiredBlocks(buildSession?.jokerBudgetCost)
    : null;
  const hint = jokerRequired != null
    ? 'この場所の近くに置いてください。'
    : activeBuildPlan
      ? (workshopPlan ? null : getPlanHint(activeBuildPlan, activeBuildBug?.scale))
      : '先に不満画面で解決型を選択してください。';
  const planLabel = activeBuildPlan === JOKER_PLAN_ID
    ? '独自案'
    : getPlanContextLabel(needType, activeBuildPlan, activeBuildBug?.sourceAnnotationId);
  const conditionBadges = progress.map((item) => ({
    key: item.name,
    label: item.name,
    current: Math.min(item.current, item.required),
    required: item.required,
    done: item.current >= item.required,
  }));
  const capBadge = Number.isFinite(blockCap) ? {
    key: 'cap',
    label: '上限',
    current: blocksPlaced,
    required: blockCap,
    done: false,
  } : null;
  const badgeStyle = (done) => ({
    display: 'inline-flex',
    alignItems: 'center',
    padding: '6px 10px',
    borderRadius: 999,
    background: done ? 'rgba(129, 199, 132, 0.22)' : 'rgba(255,255,255,0.08)',
    border: `1px solid ${done ? 'rgba(129, 199, 132, 0.75)' : 'rgba(255,255,255,0.28)'}`,
    color: '#fff',
    fontSize: 16,
    fontWeight: 800,
    lineHeight: 1.2,
  });

  return (
    <div style={{
      position: 'absolute',
      top: '18px',
      left: 'max(16px, min(calc((100vw - min(720px, 100vw - 400px)) / 2), calc(100vw - 392px - min(720px, 100vw - 400px))))',
      zIndex: 1200,
      width: 'min(720px, calc(100vw - 400px))',
      maxWidth: 'calc(100vw - 24px)',
      background: 'rgba(6, 16, 30, 0.96)',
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
        fontSize: 16,
        fontWeight: 800,
        color: missionColor,
      }}
      >
        <span>建築ミッション</span>
        <span>{buildCheck?.ok ? '条件達成' : '未完了'}</span>
      </div>
      {planLabel && (
        <div style={{ fontSize: 16, fontWeight: 800, color: '#fff8e1', lineHeight: 1.4, marginBottom: 8 }}>
          選択：{planLabel}
        </div>
      )}
      {hint && (
        <div style={{ fontSize: 15, color: missionColor, lineHeight: 1.45, fontWeight: 700, marginBottom: 8 }}>
          {hint}
        </div>
      )}
      {conditionBadges.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16, fontWeight: 800, color: missionColor }}>クリア条件：</span>
          {conditionBadges.map((badge) => (
            <span key={badge.key} style={badgeStyle(badge.done)}>
              {`[ ${badge.label} ${badge.current} / ${badge.required} ]`}
            </span>
          ))}
        </div>
      )}
      <div style={{
        marginTop: 8,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 10,
        fontSize: 15,
        color: '#eceff1',
        fontWeight: 700,
      }}
      >
        <span>
          確定時コスト
          {' '}
          {policyCost}
        </span>
        {capBadge && (
          <span>
            ブロック数上限
            {' '}
            {capBadge.current}
            {' / '}
            {capBadge.required}
          </span>
        )}
      </div>
      {buildFinishError && (
        <div style={{
          fontSize: '14px',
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
