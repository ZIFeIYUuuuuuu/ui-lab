import type { Adjustments } from "./contracts";
// Sample the unit-step response of a mass-spring-damper. The user controls
// playback duration independently. Taper residual motion at the end of the curve.
export function springSamples({
  stiffness = 260,
  damping = 24,
  mass = 1,
}: Adjustments) {
  const w = Math.sqrt(stiffness / mass),
    a = damping / (2 * mass);
  const f = Math.sqrt(Math.abs(w * w - a * a));
  const samples = Array.from({ length: 81 }, (_, i) => {
    const t = i / 80;
    const residual =
      f < 1e-6
        ? (1 + a * t) * Math.exp(-a * t)
        : a < w
          ? Math.exp(-a * t) * (Math.cos(f * t) + (a / f) * Math.sin(f * t))
          : ((a + f) * Math.exp((-a + f) * t) -
              (a - f) * Math.exp((-a - f) * t)) /
            (2 * f);
    const end = Math.max(0, (t - 0.75) * 4);
    return Number((1 - residual * (1 - end * end * (3 - 2 * end))).toFixed(5));
  });
  return samples;
}
