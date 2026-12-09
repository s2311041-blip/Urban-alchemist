import { describe, expect, it } from 'vitest';
import { getPlanPreviewDeltas } from '../utils/planSatisfaction';
import { buildPlanResolutionFeedback } from '../utils/planResolutionFeedback';
import { evaluateBugResolution } from '../utils/barrierActions';
import { createImprovementSession } from '../utils/improvementSession';
import { getSelectablePlansForQuest } from './tradeoffMatrix';

describe('workshop challenge sheet', () => {
  it('uses the station sheet instead of the shared danger row', () => {
    const preview = getPlanPreviewDeltas('S', 'maintenance', 'point', 'ws-shiomi-bikes');
    expect(preview.budgetCost).toBe(30);
    expect(preview.deltas).toMatchObject({ link: -15, place: -5, inclusive: 20, livability: 0 });
    expect(getSelectablePlansForQuest({
      needType: 'S',
      sourceAnnotationId: 'ws-shiomi-bikes',
    }).slice(0, 3)).toEqual(['maintenance', 'detour_path', 'sign_info']);
  });

  it('speaks the dedicated lines and does not say ignore', () => {
    const lines = buildPlanResolutionFeedback({
      needType: 'S',
      planId: 'ignore',
      sourceAnnotationId: 'ws-shiomi-bikes',
      questComment: '駅前の点字ブロック',
    });
    const text = lines.map((line) => line.text).join('\n');
    expect(text).toContain('今回は手を打たず、現状維持としました。');
    expect(text).toContain('手を打たない判断');
    expect(text).not.toContain('ignore');
  });

  it('gives the slope plan its own numbers and speaker', () => {
    const preview = getPlanPreviewDeltas('L', 'detour_path', 'point', 'ws-slope-blind');
    expect(preview.deltas).toMatchObject({ link: -15, place: 0, inclusive: 15, livability: 0 });
    expect(getPlanPreviewDeltas('L', 'lighting', 'point', 'ws-slope-blind').deltas.link).toBe(20);
    expect(getPlanPreviewDeltas('S', 'lighting', 'point', 'ws-lane-bikes').deltas).toMatchObject({
      link: -10,
      place: -5,
      inclusive: 10,
      livability: 20,
    });
    expect(getPlanPreviewDeltas('S', 'sign_info', 'point', 'ws-shiomi-bikes').deltas.inclusive).toBe(-10);
    const lines = buildPlanResolutionFeedback({
      needType: 'L',
      planId: 'lighting',
      sourceAnnotationId: 'ws-slope-blind',
      questComment: '点字ブロックのすぐ横に太い電柱',
    });
    expect(lines[1].speaker).toBe('スムーズに移動したい人');
    expect(lines[1].color).toBe('#00bcd4');
    expect(lines[1].text).toContain('電柱の前後');
  });

  it('colors each persona with the same color as the opening', () => {
    const lines = buildPlanResolutionFeedback({
      needType: 'S',
      planId: 'maintenance',
      sourceAnnotationId: 'ws-shiomi-bikes',
      questComment: '駅前の点字ブロック',
    });
    expect(lines[1].color).toBe('#66bb6a');
    expect(lines[2].color).toBe('#00bcd4');
    expect(lines.map((line) => line.color)).not.toContain('#ef5350');
  });

  it('clears the hospital exit only with two humps and two poles', () => {
    const bug = {
      pos: [0, 0, 0],
      chosenPlan: 'maintenance',
      sourceAnnotationId: 'ws-shiomi-bikes',
      scale: 'point',
    };
    const near = (shape, extra = {}) => ({ shape, pos: [1, 0, 0], ...extra });
    expect(evaluateBugResolution(bug, [
      near('half'),
      near('half'),
      near('pole'),
      near('pole'),
    ]).ok).toBe(true);
    expect(evaluateBugResolution(bug, [
      near('half'),
      near('pole'),
      near('pole'),
    ]).ok).toBe(false);
  });

  it('uses the sheet block cap for each solution', () => {
    const session = createImprovementSession({
      id: 'bug',
      sourceAnnotationId: 'ws-underpass-rest',
      chosenPlan: 'maintenance',
      scale: 'area',
    }, []);
    expect(session.maxBlocks).toBe(15);
  });
});
