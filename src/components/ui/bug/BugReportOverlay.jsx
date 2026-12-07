import React, { useEffect, useMemo, useState } from 'react';
import { X, Hammer, Pencil } from 'lucide-react';
import { useGameStore } from '../../../store/useGameStore';
import { PhotoPinSurface } from '../PhotoPinSurface';
import {
  getPlanHint,
  NEED_CATEGORY_OPTIONS,
  PLAN_LABEL,
  PLAN_DESCRIPTION,
  SEVERITY_OPTIONS,
  TARGET_GROUP_ICON_BY_LABEL,
  TIME_TAG_ICON_BY_LABEL,
} from '../../../constants/barrierData';
import { getWorkshopPlan } from '../../../constants/workshopChallenges';
import {
  PLAN_CARD_ACCENT,
  BUG_REPORT_COPY,
  BUG_REPORT_STYLE,
  getPlaceArchetypeLabel,
  getNeedCategoryChipStyle,
  getDemographicChipStyle,
  getTimeTagChipStyle,
  getSeverityChipStyle,
  getAffectedGroupsChipStyle,
  getPlanGridStyle,
  getPlanCardStyle,
} from '../../../constants/ui/bugReportOverlay';
import { Pictogram } from '../Pictogram';
import { getSelectablePlansForQuest } from '../../../constants/tradeoffMatrix';
import {
  DEFAULT_BARRIER_META,
  TYPE_TO_BARRIER_META,
} from '../../../constants/barrierData';
import {
  getPlanContextDescription,
  getPlanContextLabel,
} from '../../../constants/planContextLabels';
import {
  getPlanPreviewDeltas,
} from '../../../utils/planSatisfaction';
import { IslandSatisfactionBlock } from '../consensus/IslandSatisfactionBlock';
import { formatPersonaNotation, getPersona } from '../../../constants/personas';
import { workshopPersonaKey } from '../../../store/helpers/workshopIslandSeed';
import { JokerPlanForm } from '../consensus/JokerPlanForm';
import {
  JOKER_BUDGET_MAX,
  JOKER_BUDGET_MIN,
  JOKER_PLAN_ID,
} from '../../../utils/jokerPlan';

const SEVERITY_LABEL = Object.fromEntries(
  SEVERITY_OPTIONS.map((opt) => [opt.id, opt.label]),
);
const SEVERITY_ICON = Object.fromEntries(
  SEVERITY_OPTIONS.map((opt) => [opt.id, opt.iconSrc]),
);
const IGNORE_PLAN_ID = 'ignore';
const JOKER_PLAN_LABEL = '独自案をつくる';
const JOKER_PLAN_DESCRIPTION = '型に当てはまらない案を、話し合って自分たちで設計します。';
const JOKER_PLAN_HINT = '予算と4属性の増減を自分たちで決め、そのままDIYで形にします。';

export const BugReportOverlay = ({
  activeBug,
  setActiveBug = () => {},
  setIsReturning = () => {},
  bugs = [],
  startDIY = () => {},
  setBugChosenPlan = () => {},
  openAREditQuest = () => {},
  ignoreQuest,
  commitJokerQuest,
}) => {
  const bug = useMemo(() => bugs.find((b) => b.id === activeBug), [bugs, activeBug]);
  const effectiveNeedType = useMemo(() => {
    if (!bug) return null;
    return bug.needType ?? TYPE_TO_BARRIER_META[bug.type]?.needType ?? DEFAULT_BARRIER_META.needType ?? 'P';
  }, [bug]);
  const selectablePlans = useMemo(() => {
    if (!effectiveNeedType) return [];
    return getSelectablePlansForQuest({
      needType: effectiveNeedType,
      includeIgnore: true,
      sourceAnnotationId: bug.sourceAnnotationId,
    });
  }, [effectiveNeedType, bug]);
  const initialSelectedPlan = useMemo(() => {
    if (!bug) return null;
    if (bug.chosenPlan && selectablePlans.includes(bug.chosenPlan)) return bug.chosenPlan;
    return selectablePlans[0] ?? null;
  }, [bug, selectablePlans]);
  const [selectedPlan, setSelectedPlan] = useState(initialSelectedPlan);
  const [phase, setPhase] = useState('decision');
  const [sideBySide, setSideBySide] = useState(() => (
    typeof window !== 'undefined' && window.innerWidth >= 960
  ));
  const remainingBudget = useGameStore((s) => s.remainingBudget);

  useEffect(() => {
    setSelectedPlan(initialSelectedPlan);
  }, [initialSelectedPlan, activeBug]);

  useEffect(() => {
    setPhase('decision');
  }, [activeBug]);

  useEffect(() => {
    const onResize = () => setSideBySide(window.innerWidth >= 960);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isIgnoreSelected = selectedPlan === IGNORE_PLAN_ID;
  const isJokerSelected = selectedPlan === JOKER_PLAN_ID;

  if (!activeBug || !bug) return null;

  const needCategory = NEED_CATEGORY_OPTIONS.find((opt) => opt.needType === bug.needType);
  const placeLabel = bug.placeText?.trim() || getPlaceArchetypeLabel(bug.placeArchetype);
  const persona = getPersona(workshopPersonaKey(bug));
  const speakerLabel = persona ? `${formatPersonaNotation(persona.key)}（${persona.role}）` : bug.demographic;
  const fallbackPhoto = 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&q=80&w=800';
  const heroPhoto = bug.photo || fallbackPhoto;
  const canEditPost = bug.isMine && bug.sourceQuestId && !bug.solved;
  return (
    <div style={BUG_REPORT_STYLE.overlay}>
      <div style={sideBySide ? BUG_REPORT_STYLE.stage : BUG_REPORT_STYLE.stageStacked}>
      <div style={sideBySide ? BUG_REPORT_STYLE.photoColumn : BUG_REPORT_STYLE.photoColumnStacked}>
        <PhotoPinSurface
          imageUrl={heroPhoto}
          pins={bug.photoPins ?? []}
          height="100%"
          backgroundFit="contain"
        />
      </div>
      <div style={BUG_REPORT_STYLE.infoColumn} className="bug-report-scroll">
        <div style={BUG_REPORT_STYLE.closeRow}>
          {canEditPost && (
            <button
              type="button"
              onClick={() => {
                setActiveBug(null);
                openAREditQuest(bug.sourceQuestId);
              }}
              style={BUG_REPORT_STYLE.closeButton}
              title="投稿を編集"
            >
              <Pencil size={20} color="white" />
            </button>
          )}
          <button
            type="button"
            onClick={() => { setActiveBug(null); setIsReturning(true); }}
            style={BUG_REPORT_STYLE.closeButton}
          >
            <X size={28} color="white" />
          </button>
        </div>
          <div style={BUG_REPORT_STYLE.content}>
          <div style={BUG_REPORT_STYLE.chipRow}>
            {needCategory && (
              <span style={getNeedCategoryChipStyle()}>
                <Pictogram src={needCategory.iconSrc} size={18} alt={needCategory.label} />
                {needCategory.label}
              </span>
            )}
            {placeLabel && (
              <span style={BUG_REPORT_STYLE.placeTypeChip}>
                {BUG_REPORT_COPY.placeTypePrefix} {placeLabel}
              </span>
            )}
            <span style={getDemographicChipStyle()}>{speakerLabel}</span>
            {bug.timeTag && (
              <span style={getTimeTagChipStyle()}>
                <span style={BUG_REPORT_STYLE.tagChip}>
                  <Pictogram src={TIME_TAG_ICON_BY_LABEL[bug.timeTag]} size={18} alt={bug.timeTag} />
                  {bug.timeTag}
                </span>
              </span>
            )}
            {bug.severity && (
              <span style={getSeverityChipStyle()}>
                <span style={BUG_REPORT_STYLE.tagChip}>
                  <Pictogram src={SEVERITY_ICON[bug.severity]} size={18} alt={SEVERITY_LABEL[bug.severity] ?? bug.severity} />
                  {SEVERITY_LABEL[bug.severity] ?? bug.severity}
                </span>
              </span>
            )}
            {Array.isArray(bug.affectedGroups) && bug.affectedGroups.length > 0 && (
              <span style={getAffectedGroupsChipStyle()}>
                {bug.affectedGroups.map((group) => (
                  <span key={group} style={BUG_REPORT_STYLE.tagChip}>
                    <Pictogram src={TARGET_GROUP_ICON_BY_LABEL[group]} size={18} alt={group} />
                    {group}
                  </span>
                ))}
              </span>
            )}
          </div>
          {persona && (
            <div style={{
              fontSize: 18,
              fontWeight: 800,
              color: persona.color,
              marginBottom: 6,
            }}
            >
              {formatPersonaNotation(persona.key)}の声
            </div>
          )}
          <p style={BUG_REPORT_STYLE.comment}>
            「{bug.comment}」
          </p>
          {phase !== 'plan' && (
            <IslandSatisfactionBlock compact variant="overlay" />
          )}
          {phase === 'plan' && effectiveNeedType && selectedPlan && !isJokerSelected && (
            <IslandSatisfactionBlock
              compact
              variant="overlay"
              previewNeedType={effectiveNeedType}
              previewPlanId={selectedPlan}
              previewSourceId={bug.sourceAnnotationId}
            />
          )}
          {phase === 'decision' ? (
            <div style={BUG_REPORT_STYLE.actionRow}>
              <button
                onClick={() => {
                  setActiveBug(null);
                  setIsReturning(true);
                }}
                style={{ ...BUG_REPORT_STYLE.buttonBase, ...BUG_REPORT_STYLE.secondaryButton }}
              >
                {BUG_REPORT_COPY.cancel}
              </button>
              <button
                onClick={() => setPhase('plan')}
                style={{ ...BUG_REPORT_STYLE.buttonBase, ...BUG_REPORT_STYLE.primaryResolveButton }}
              >
                <Hammer size={22} />
                {BUG_REPORT_COPY.resolve}
              </button>
            </div>
          ) : phase === 'joker' ? (
            <JokerPlanForm
              remainingBudget={remainingBudget ?? 0}
              onCancel={() => setPhase('plan')}
              onSubmit={(payload) => {
                // 成功時は startDIY が activeBug を閉じて建築モードへ移す
                commitJokerQuest?.(activeBug, payload);
              }}
            />
          ) : (
            <>
              {selectablePlans.length > 0 && (
                <div style={BUG_REPORT_STYLE.planSection}>
                  <div style={BUG_REPORT_STYLE.planTitle}>
                    {BUG_REPORT_COPY.choosePlan}
                  </div>
                  <div style={getPlanGridStyle(selectablePlans.length)}>
                    {selectablePlans.map((plan) => {
                      const active = selectedPlan === plan;
                      const isIgnorePlan = plan === IGNORE_PLAN_ID;
                      const isJokerPlan = plan === JOKER_PLAN_ID;
                      const accent = PLAN_CARD_ACCENT[plan] ?? '#90caf9';
                      const cardDeltas = effectiveNeedType && !isJokerPlan
                        ? getPlanPreviewDeltas(effectiveNeedType, plan, 'point', bug.sourceAnnotationId)
                        : null;
                      const contextLabel = isIgnorePlan
                        ? (getPlanContextLabel(effectiveNeedType, plan, bug.sourceAnnotationId) ?? BUG_REPORT_COPY.ignorePlanLabel)
                        : isJokerPlan
                          ? JOKER_PLAN_LABEL
                          : getPlanContextLabel(effectiveNeedType, plan, bug.sourceAnnotationId);
                      const contextDescription = isIgnorePlan
                        ? (getPlanContextDescription(effectiveNeedType, plan, bug.sourceAnnotationId) ?? BUG_REPORT_COPY.ignorePlanDescription)
                        : isJokerPlan
                          ? JOKER_PLAN_DESCRIPTION
                          : getPlanContextDescription(effectiveNeedType, plan, bug.sourceAnnotationId);
                      const buildHint = isIgnorePlan
                        ? null
                        : isJokerPlan
                          ? JOKER_PLAN_HINT
                          : (getWorkshopPlan(bug.sourceAnnotationId, plan)?.clearText
                            ?? getPlanHint(plan, bug.scale)
                            ?? BUG_REPORT_COPY.planFallbackHint);
                      const costLabel = isJokerPlan
                        ? `${JOKER_BUDGET_MIN}〜${JOKER_BUDGET_MAX}`
                        : String(cardDeltas?.budgetCost ?? 0);
                      return (
                        <button
                          key={plan}
                          type="button"
                          onClick={() => {
                            setSelectedPlan(plan);
                            if (!isJokerPlan) setBugChosenPlan(activeBug, plan);
                          }}
                          style={getPlanCardStyle({ active, accent })}
                        >
                          <div style={BUG_REPORT_STYLE.planCardHeader}>
                            <div style={BUG_REPORT_STYLE.planLabel}>
                              {contextLabel ?? PLAN_LABEL[plan] ?? plan}
                            </div>
                            <div style={{
                              flexShrink: 0,
                              fontSize: 16,
                              fontWeight: 800,
                              color: '#ffcc80',
                              letterSpacing: '0.02em',
                            }}
                            >
                              コスト {costLabel}
                            </div>
                          </div>
                          <div style={{ fontSize: 16, fontWeight: 600, color: '#e1f5fe', lineHeight: 1.5 }}>
                            {contextDescription ?? PLAN_DESCRIPTION[plan] ?? ''}
                          </div>
                          {buildHint && (
                            <div style={{
                              marginTop: 10,
                              padding: '8px 10px',
                              borderRadius: 8,
                              background: 'rgba(255, 213, 79, 0.16)',
                              borderLeft: '4px solid #ffd54f',
                            }}
                            >
                              <div style={{ fontSize: 13, fontWeight: 800, color: '#ffd54f', marginBottom: 3 }}>
                                建築内容
                              </div>
                              <div style={{ fontSize: 16, fontWeight: 700, color: '#fff8e1', lineHeight: 1.45 }}>
                                {buildHint}
                              </div>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              <div style={BUG_REPORT_STYLE.actionRow}>
                <button
                  onClick={() => setPhase('decision')}
                  style={{ ...BUG_REPORT_STYLE.buttonBase, ...BUG_REPORT_STYLE.secondaryButton }}
                >
                  {BUG_REPORT_COPY.back}
                </button>
                <button
                  onClick={() => {
                    if (isJokerSelected) {
                      setPhase('joker');
                      return;
                    }
                    if (isIgnoreSelected) {
                      if (window.confirm('この声を無視してよろしいですか？（深刻な満足度ペナルティがあります）')) {
                        if (bug.sourceQuestId || bug.id) {
                          ignoreQuest?.(bug.sourceQuestId || bug.id);
                        }
                        setActiveBug(null);
                        setIsReturning(true);
                      }
                      return;
                    }
                    startDIY(activeBug, selectedPlan);
                  }}
                  disabled={!selectedPlan}
                  style={isIgnoreSelected
                    ? BUG_REPORT_STYLE.ignoreConfirmButton
                    : BUG_REPORT_STYLE.startButton}
                >
                  <Hammer size={20} />
                  {isIgnoreSelected
                    ? BUG_REPORT_COPY.confirmIgnore
                    : isJokerSelected
                      ? '独自案を設計する'
                      : BUG_REPORT_COPY.startBuild}
                </button>
              </div>
            </>
          )}
          </div>
      </div>
      </div>
    </div>
  );
};


