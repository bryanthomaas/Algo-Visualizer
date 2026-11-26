export function rubberBand(overshoot: number, dimension: number, c = 0.55): number {
  return (overshoot * dimension * c) / (dimension + c * Math.abs(overshoot));
}

export function projectVelocity(velocityPxPerSec: number, decelerationRate = 0.998): number {
  return ((velocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

export function selectSnapDetent(
  currentY: number,
  velocityPxPerSec: number,
  detents: number[],
  decelerationRate = 0.99
): number {
  const projected = currentY + projectVelocity(velocityPxPerSec, decelerationRate);
  return detents.reduce((best, d) =>
    Math.abs(d - projected) < Math.abs(best - projected) ? d : best
  );
}

export function shouldDismissSwipe(
  signedOffsetPx: number,
  signedVelocityPxPerMs: number,
  distanceThresholdPx: number,
  flickThresholdPxPerMs = 0.11
): boolean {
  if (Math.abs(signedVelocityPxPerMs) > flickThresholdPxPerMs) {
    return signedVelocityPxPerMs > 0;
  }
  return signedOffsetPx > distanceThresholdPx;
}

export function swiftUISpring(duration = 0.5, bounce = 0) {
  const stiffness = Math.pow((2 * Math.PI) / duration, 2);
  const damping =
    bounce >= 0
      ? (4 * Math.PI * (1 - bounce)) / duration
      : (4 * Math.PI) / (duration * (1 + bounce));
  return { type: "spring" as const, mass: 1, stiffness, damping };
}
