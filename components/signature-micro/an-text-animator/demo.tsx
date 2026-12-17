import TextAnimator from "./text-animator";

export default function Demo() {
  return <TextAnimator className="h-full text-4xl font-bold" samples={["Shape time", "Find rhythm"]} spec={{ id: "demo", target: "per-word", enter: { durationMs: 600, staggerMs: 95, easing: "ease-out", from: { opacity: 0, yPx: 20 }, to: { opacity: 1, yPx: 0 } }, exit: { durationMs: 380, staggerMs: 55, easing: "ease-in", from: { opacity: 1 }, to: { opacity: 0 } }, swap: { mode: "sequential" } }} />;
}
