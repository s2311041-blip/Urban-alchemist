/** 縦の丸柱は中心から上下 0.25（全高 0.5）。横柱を積むときもこの高さで一段上げる。 */
export const POLE_HALF_HEIGHT = 0.25;

/**
 * 横の丸柱を横の丸柱の上に置くとき、縦柱1本ぶん上の中心高さ。
 * 横棒どうしが重ならず、漢数字の「二」のように間が空く。
 */
export const stackedHorizontalPoleY = (supportY, supportScaleY = 1, placeScaleY = 1) => {
  const supportScale = Number.isFinite(supportScaleY) ? supportScaleY : 1;
  const placeScale = Number.isFinite(placeScaleY) ? placeScaleY : 1;
  return supportY + POLE_HALF_HEIGHT * supportScale + POLE_HALF_HEIGHT * placeScale;
};

/** 縦の丸柱の中心。下端が場所プリセットの床に乗る。 */
export const verticalPoleOnSurfaceY = (surfaceY, scaleY = 1) => {
  const sy = Number.isFinite(scaleY) ? scaleY : 1;
  return surfaceY + POLE_HALF_HEIGHT * sy;
};
