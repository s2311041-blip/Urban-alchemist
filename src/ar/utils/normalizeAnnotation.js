import { NEED_TYPE_TO_DEFAULT_TYPE } from '../../constants/barrierData';
import {
  categoryIdFromAnnotation,
  getNoticeCategory,
} from '../constants/noticeCategories';

const newId = () => `ar-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const TIME_TAG_ID_TO_LABEL = {
  morning: '朝',
  day: '昼',
  evening: '夕方',
  night: '夜',
  always: 'いつでも',
};

/**
 * 投稿フローから RQ1/RQ2 共通アノテーションを生成
 */
export function buildAnnotationFromDraft(draft, {
  authorId,
  profileTags = [],
  existingId,
  existingCreatedAt,
  participantNumber = null,
} = {}) {
  const now = Date.now();
  const categoryId = categoryIdFromAnnotation(draft);
  const category = getNoticeCategory(categoryId);
  const positive = categoryId === 'positive_place' || draft.postKind === 'good';
  const kind = positive ? 'positive' : 'barrier';
  const needType = positive ? 'O' : (category?.needType ?? draft.needType ?? 'O');
  const timeTagId = draft.timeTag ?? 'always';

  return {
    id: existingId ?? draft.id ?? newId(),
    authorId: authorId ?? 'anon',
    participantNumber: participantNumber || null,
    createdAt: existingCreatedAt ?? now,
    updatedAt: now,
    recordKind: 'notice',
    kind,
    postKind: positive ? 'good' : 'bad',
    categoryId: categoryId ?? null,
    categoryLabel: category?.label ?? draft.categoryLabel ?? null,
    classificationMessage: draft.classificationMessage?.trim() || null,
    comment: draft.comment?.trim() ?? '',
    photo: draft.photo ?? null,
    photoPins: Array.isArray(draft.photoPins) ? draft.photoPins : [],
    authorGeo: draft.authorGeo ?? null,
    worldPin: draft.worldPin ?? null,
    capturePose: draft.capturePose ?? null,
    screenTap: draft.screenTap ?? null,
    distanceM: draft.distanceM ?? null,
    needType,
    type: NEED_TYPE_TO_DEFAULT_TYPE[needType] ?? 'danger',
    placeArchetype: draft.placeArchetype ?? null,
    placeText: draft.placeText?.trim() || null,
    whoText: draft.whoText?.trim() || null,
    contextText: draft.contextText?.trim() || null,
    affectedGroups: Array.isArray(draft.affectedGroups) ? [...draft.affectedGroups] : [],
    affectedOther: draft.affectedOther?.trim() || null,
    timeTag: TIME_TAG_ID_TO_LABEL[timeTagId] ?? 'いつでも',
    timeTagId,
    severity: draft.severity ?? 'low',
    profileTags: [...profileTags],
    classification: draft.classification ?? null,
    promptKind: draft.promptKind ?? 'free',
    promptId: draft.promptId ?? null,
    promptTitle: draft.promptTitle?.trim() || null,
    pointsAwarded: computePoints(draft),
    captureMode: draft.placementMode === 'webxr' ? 'webxr' : 'onsite',
    placementMode: draft.placementMode ?? 'geo',
    xrLocalAnchor: draft.xrLocalAnchor ?? null,
    isMine: true,
  };
}

export function computePoints(draft) {
  let pts = 10;
  if ((draft.comment?.trim().length ?? 0) >= 20) pts += 5;
  if (draft.worldPin) pts += 5;
  return pts;
}

export function annotationToGameExport(annotation) {
  return {
    recordKind: 'notice',
    postKind: annotation.postKind ?? (annotation.kind === 'positive' ? 'good' : 'bad'),
    categoryId: categoryIdFromAnnotation(annotation),
    photo: annotation.photo,
    comment: annotation.comment,
    photoPins: annotation.photoPins,
    needType: annotation.needType,
    placeArchetype: annotation.placeArchetype,
    affectedGroups: annotation.affectedGroups,
    affectedOther: annotation.affectedOther,
    timeTag: annotation.timeTag,
    severity: annotation.severity,
    captureMode: 'onsite',
    geo: annotation.authorGeo,
    worldPin: annotation.worldPin,
    capturePose: annotation.capturePose,
    classification: annotation.classification ?? null,
    type: annotation.type,
  };
}

export function annotationToExportRecord(annotation) {
  return {
    id: annotation.id,
    authorId: annotation.authorId,
    participantNumber: annotation.participantNumber ?? null,
    recordKind: annotation.recordKind ?? 'notice',
    kind: annotation.kind,
    categoryId: categoryIdFromAnnotation(annotation),
    categoryLabel: annotation.categoryLabel ?? getNoticeCategory(categoryIdFromAnnotation(annotation))?.label ?? null,
    comment: annotation.comment,
    worldPin: annotation.worldPin,
    authorGeo: annotation.authorGeo,
    capturePose: annotation.capturePose,
    needType: annotation.needType,
    placeArchetype: annotation.placeArchetype,
    affectedGroups: annotation.affectedGroups,
    affectedOther: annotation.affectedOther,
    timeTag: annotation.timeTag,
    severity: annotation.severity,
    profileTags: annotation.profileTags,
    createdAt: annotation.createdAt,
    hasPhoto: Boolean(annotation.photo),
    pointsAwarded: annotation.pointsAwarded,
  };
}
