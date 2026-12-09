const toHalfWidthDigits = (value) => value.replace(/[０-９]/g, (ch) => (
  String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
));

/** 配った整理番号。全角数字は半角にして、数字だけを受け付ける。 */
export function normalizeParticipantNumber(raw) {
  const value = toHalfWidthDigits(String(raw ?? '').trim().replace(/\s+/g, ''));
  if (!/^[0-9]{1,12}$/.test(value)) return null;
  return value;
}

/** 同じ端末でも、整理番号が違えば別の人の投稿として扱う。 */
export function ownsAnnotation(annotation, authorId, participantNumber) {
  if (!annotation || !authorId || annotation.authorId !== authorId) return false;
  if (annotation.participantNumber && participantNumber
    && annotation.participantNumber !== participantNumber) {
    return false;
  }
  return true;
}
