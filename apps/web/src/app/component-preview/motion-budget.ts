import { maxAutomaticPreviews } from "./motion-policy";

const waiting = new Map<(granted: boolean) => void, number>();

function allocate() {
  const ranked = [...waiting].sort((a, b) => b[1] - a[1]);
  ranked.forEach(([notify], index) => notify(index < maxAutomaticPreviews));
}

export function requestAutomaticPreview(priority: number, notify: (granted: boolean) => void) {
  waiting.set(notify, priority);
  allocate();
  return () => { waiting.delete(notify); allocate(); };
}
