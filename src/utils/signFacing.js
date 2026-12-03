/** 看板の文字面（+180° の板）がカメラ側を向くヨー。90°単位。 */
export const signRotationTowardCamera = (cameraPosition, target) => {
  const dx = (cameraPosition?.x ?? 0) - (target?.[0] ?? 0);
  const dz = (cameraPosition?.z ?? 0) - (target?.[2] ?? 0);
  if (dx * dx + dz * dz < 1e-4) return 0;
  const degrees = Math.atan2(-dx, -dz) * 180 / Math.PI;
  return ((Math.round(degrees / 90) * 90) % 360 + 360) % 360;
};

export const combineSignRotation = (viewRotation, offset) => (
  (((viewRotation || 0) + (offset || 0)) % 360 + 360) % 360
);
