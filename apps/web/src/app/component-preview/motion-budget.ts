import { maxAutomaticPreviews } from "./motion-policy";

const waiting = new Set<(granted: boolean) => void>();

function allocate() {
  let index = 0;
  for (const notify of waiting) notify(index++ < maxAutomaticPreviews);
}

export function requestAutomaticPreview(notify: (granted: boolean) => void) {
  waiting.add(notify);
  allocate();
  return () => { waiting.delete(notify); allocate(); };
}
