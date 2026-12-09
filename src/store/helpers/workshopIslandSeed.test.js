import { describe, expect, it } from 'vitest';
import { countShapesNear } from '../../utils/barrierValidation.js';
import { layoutBlockY } from '../../utils/placePresets.js';
import { getIslandTopYAt } from '../../utils/terrainPlacement.js';
import { QUEST_STATUS } from './questState.js';
import { applyWorkshopNarrative, createWorkshopIslandState, workshopPersonaKey } from './workshopIslandSeed.js';

describe('createWorkshopIslandState', () => {
  it('starts the island with the four demo complaints already placed', () => {
    const { bugs, quests, placedBlocks, islandChunks } = createWorkshopIslandState();

    expect(quests).toHaveLength(4);
    expect(bugs).toHaveLength(4);
    expect(quests.every((quest) => quest.questStatus === QUEST_STATUS.ON_ISLAND)).toBe(true);
    expect(quests.map((quest) => quest.linkedBugId)).toEqual(bugs.map((bug) => bug.id));
    expect(bugs.map((bug) => bug.comment[0])).toEqual(['病', '点', '水', '歩']);
    expect(bugs.map((bug) => bug.photo)).toEqual([
      '/workshop/shiomi-bikes.jpg',
      '/workshop/slope-blind.jpg',
      '/workshop/underpass-rest.jpg',
      '/workshop/lane-night.jpg',
    ]);
    expect(bugs.map((bug) => bug.personaKey)).toEqual([
      'inclusive',
      'link',
      'place',
      'livability',
    ]);
    expect(bugs.map((bug) => bug.demographic)).toEqual([
      '【安全】安全・安心に利用したい人（車椅子・ベビーカー）',
      '【移動】スムーズに移動したい人（通勤・通学）',
      '【賑わい】街でゆっくり過ごしたい人（高齢者・家族連れ）',
      '【静けさ】静かに暮らしたい人（近隣住民）',
    ]);
    expect(bugs.map((bug) => [bug.pos[0], bug.pos[2]])).toEqual([
      [-11, -11],
      [11, -11],
      [-11, 11],
      [11, 11],
    ]);
    const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const corners = bugs.map((bug) => [bug.pos[0], bug.pos[2]]);
    expect(gap(corners[0], corners[1])).toBe(gap(corners[0], corners[2]));
    expect(gap(corners[1], corners[3])).toBe(gap(corners[2], corners[3]));
    expect(quests.map((quest) => quest.placeText)).toEqual([
      '病院の出入口',
      '幹線道路の歩道',
      '水辺の散歩道',
      '路地・住宅街',
    ]);
    const saved = applyWorkshopNarrative({
      sourceAnnotationId: 'ws-shiomi-bikes',
      comment: '駅前の点字ブロックのすぐ真横',
      placeText: '駅前・広場',
      photoPins: [{ id: 'spot', nx: 0.1, ny: 0.1 }],
      solved: true,
    });
    expect(saved.comment.startsWith('病院の駐車場')).toBe(true);
    expect(saved.comment).not.toMatch(/です。/);
    expect(saved.placeText).toBe('病院の出入口');
    expect(saved.solved).toBe(true);
    expect(saved.photoPins).toEqual([{ id: 'spot', nx: 0.42, ny: 0.58 }]);
    expect(applyWorkshopNarrative({
      sourceAnnotationId: 'ws-underpass-rest',
      photoPins: [],
    }).photoPins).toEqual([{ id: 'spot', nx: 0.31, ny: 0.62 }]);
    expect(applyWorkshopNarrative({
      sourceAnnotationId: 'ws-slope-blind',
      photoPins: [],
    }).photoPins).toEqual([{ id: 'spot', nx: 0.50, ny: 0.66 }]);
    const roadBug = bugs.find((bug) => bug.personaKey === 'link');
    expect(countShapesNear(roadBug.pos, placedBlocks, ['path'], 6)).toBe(0);
    expect(workshopPersonaKey({ sourceAnnotationId: 'ws-slope-blind' })).toBe('link');
    expect(workshopPersonaKey({ sourceAnnotationId: 'ar-1792483946203-3yxt010' })).toBe('link');
    expect(workshopPersonaKey({ personaKey: 'place' })).toBe('place');
    placedBlocks.filter((block) => String(block.shape).endsWith('_layout')).forEach((block) => {
      const topY = getIslandTopYAt(block.pos[0], block.pos[2], islandChunks);
      expect(block.pos[1]).toBe(layoutBlockY(block.shape, topY));
    });
  });
});
