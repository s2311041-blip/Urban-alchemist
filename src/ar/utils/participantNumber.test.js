import { describe, expect, it } from 'vitest';
import { normalizeParticipantNumber, ownsAnnotation } from './participantNumber.js';
import { buildAnnotationFromDraft } from './normalizeAnnotation.js';

describe('participant numbers', () => {
  it('keeps a short code and rejects blanks', () => {
    expect(normalizeParticipantNumber(' 12 ')).toBe('12');
    expect(normalizeParticipantNumber('１２')).toBe('12');
    expect(normalizeParticipantNumber('A-1')).toBeNull();
    expect(normalizeParticipantNumber('十二')).toBeNull();
    expect(normalizeParticipantNumber('')).toBeNull();
  });

  it('stores the number on a new post', () => {
    const record = buildAnnotationFromDraft({
      postKind: 'bad',
      comment: '段差がある',
      worldPin: { lat: 35.65, lng: 139.82 },
    }, { authorId: 'u1', participantNumber: '12' });
    expect(record.participantNumber).toBe('12');
  });

  it('treats a different number on the same device as someone else', () => {
    const post = { authorId: 'device', participantNumber: '3' };
    expect(ownsAnnotation(post, 'device', '3')).toBe(true);
    expect(ownsAnnotation(post, 'device', '4')).toBe(false);
  });
});