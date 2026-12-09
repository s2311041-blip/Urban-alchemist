import { NEED_CATEGORY_OPTIONS } from '../../constants/barrierData';
import { KOTO_PLACE_OPTIONS } from '../constants/kotoArea';
import { getSeverityLabel } from './classifyMetaFields';
import { categoryIdFromAnnotation, getNoticeCategory } from '../constants/noticeCategories';

/** 図鑑・検索用タグをアノテーションから抽出 */
export function getAnnotationTags(annotation) {
  const tags = [];
  const category = getNoticeCategory(categoryIdFromAnnotation(annotation));
  if (category) {
    tags.push({ id: `notice:${category.id}`, label: category.label, group: 'notice' });
  }

  const need = NEED_CATEGORY_OPTIONS.find((o) => o.needType === annotation.needType);
  if (need) tags.push({ id: `need:${need.needType}`, label: need.label, group: 'need' });

  const writtenPlace = annotation.placeText?.trim();
  if (writtenPlace) {
    tags.push({ id: `place:text:${writtenPlace}`, label: writtenPlace, group: 'place' });
  } else {
    const place = KOTO_PLACE_OPTIONS.find((o) => o.id === annotation.placeArchetype);
    if (place && place.id !== 'none') tags.push({ id: `place:${place.id}`, label: place.label, group: 'place' });
  }

  if (annotation.whoText?.trim()) {
    tags.push({
      id: `who:text:${annotation.whoText.trim()}`,
      label: annotation.whoText.trim(),
      group: 'who',
    });
  } else {
    (annotation.affectedGroups ?? []).forEach((g) => {
      tags.push({ id: `who:${g}`, label: g, group: 'who' });
    });
    if (annotation.affectedOther) {
      tags.push({ id: `who:other:${annotation.affectedOther}`, label: annotation.affectedOther, group: 'who' });
    }
  }

  if (annotation.timeTag) tags.push({ id: `when:${annotation.timeTag}`, label: annotation.timeTag, group: 'when' });
  if (annotation.severity) {
    const sev = getSeverityLabel(annotation.severity);
    tags.push({ id: `sev:${annotation.severity}`, label: sev, group: 'severity' });
  }

  return tags;
}

export function filterAnnotations(annotations, {
  query = '',
  activeTagIds = [],
  scope = 'all',
  authorId,
  participantNumber,
} = {}) {
  const q = query.trim().toLowerCase();
  return annotations.filter((a) => {
    if (scope === 'mine' && authorId && a.authorId !== authorId) return false;
    if (scope === 'mine' && participantNumber && a.participantNumber
      && a.participantNumber !== participantNumber) return false;
    if (activeTagIds.length > 0) {
      const tags = getAnnotationTags(a);
      const ids = tags.map((t) => t.id);
      if (!activeTagIds.every((id) => ids.includes(id))) return false;
    }
    if (!q) return true;
    const hay = [
      a.comment,
      a.whoText,
      a.placeText,
      a.needType,
      a.placeArchetype,
      a.timeTag,
      ...(a.affectedGroups ?? []),
      a.affectedOther,
    ].filter(Boolean).join(' ').toLowerCase();
    return hay.includes(q);
  });
}

export function collectFilterChips(annotations) {
  const map = new Map();
  annotations.forEach((a) => {
    getAnnotationTags(a).forEach((t) => {
      if (!map.has(t.id)) map.set(t.id, t);
    });
  });
  return [...map.values()];
}
