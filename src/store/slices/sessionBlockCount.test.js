import { describe, expect, it } from 'vitest';
import { getPlanContextLabel } from '../../constants/planContextLabels';
import { createImprovementSession } from '../../utils/improvementSession';
import { createBugSlice } from './bugSlice';
import { createBuildSlice } from './buildSlice';

function harness(initial) {
  let state = {};
  const set = (partial) => {
    const next = typeof partial === 'function' ? partial(state) : partial;
    state = { ...state, ...next };
  };
  const get = () => state;
  state = {
    islandChunks: [],
    undoStack: [],
    redoStack: [],
    placedBlocks: [],
    bugs: [],
    questDecisions: {},
    buildMode: null,
    buildSession: null,
    selectedShape: 'block',
    signTapHintSeen: true,
    ...initial,
  };
  Object.assign(state, createBugSlice(set, get), createBuildSlice(set, get));
  return get;
}

const bug = {
  id: 'bug1',
  sourceQuestId: 'q1',
  chosenPlan: 'maintenance',
  needType: 'S',
  sourceAnnotationId: 'ws-shiomi-bikes',
};

describe('session block count', () => {
  it('undo and redo follow the blocks actually on the island', () => {
    const preset = { id: 'layout', presetLocked: true, shape: 'plaza_layout', pos: [0, 0, 0] };
    const placed = { id: 'p1', shape: 'pole', pos: [1, 0.5, 1] };
    const session = createImprovementSession(bug, [preset]);
    session.blockCount = 1;
    const get = harness({
      buildMode: 'bug1',
      bugs: [bug],
      questDecisions: { q1: { blocksPlaced: 1 } },
      buildSession: session,
      placedBlocks: [preset, placed],
      undoStack: [[preset]],
    });

    get().handleUndo();
    expect(get().placedBlocks.map((block) => block.id)).toEqual(['layout']);
    expect(get().questDecisions.q1.blocksPlaced).toBe(0);
    expect(get().buildSession.blockCount).toBe(0);

    get().handleRedo();
    expect(get().questDecisions.q1.blocksPlaced).toBe(1);
    expect(get().buildSession.blockCount).toBe(1);
  });

  it('erasing a placed block lowers the count and leaves the place set', () => {
    const preset = { id: 'layout', presetLocked: true, shape: 'plaza_layout', pos: [0, 0, 0] };
    const placed = { id: 'p1', shape: 'pole', pos: [1, 0.5, 1] };
    const session = createImprovementSession(bug, [preset]);
    session.blockCount = 1;
    const get = harness({
      buildMode: 'bug1',
      bugs: [bug],
      questDecisions: { q1: { blocksPlaced: 1 } },
      buildSession: session,
      placedBlocks: [preset, placed],
      selectedShape: 'eraser',
    });

    get().placeBlockAtHover([1, 0.5, 1]);
    expect(get().placedBlocks.map((block) => block.id)).toEqual(['layout']);
    expect(get().questDecisions.q1.blocksPlaced).toBe(0);
    expect(get().buildSession.blockCount).toBe(0);

    get().placeBlockAtHover([0, 0, 0]);
    expect(get().placedBlocks.map((block) => block.id)).toEqual(['layout']);
    expect(get().questDecisions.q1.blocksPlaced).toBe(0);
  });

  it('shows the chosen workshop plan name', () => {
    expect(getPlanContextLabel('S', 'maintenance', 'ws-shiomi-bikes'))
      .toBe('出入口の路面に減速用の緩やかな段差（ハンプ）と、歩道境界の車止めポールを整備する');
  });
});
