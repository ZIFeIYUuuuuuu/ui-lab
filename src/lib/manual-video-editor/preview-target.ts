import type { TimelineClip, TimelineDocument, TimelineTrack } from "./timeline-domain";

export type TimelineVideoTarget = Readonly<{
  clip: TimelineClip;
  track: TimelineTrack;
}>;

function videoTargets(timeline: TimelineDocument | undefined) {
  if (!timeline) return [] as TimelineVideoTarget[];
  return timeline.tracks
    .filter((track) => track.kind === "video")
    .flatMap((track) => track.clips.map((clip) => ({ clip, track })))
    .sort((left, right) => left.clip.timelineStartTicks - right.clip.timelineStartTicks);
}

export function findVideoTargetAtPlayhead(timeline: TimelineDocument | undefined, playheadTicks: number) {
  return videoTargets(timeline).find((target) => playheadTicks >= target.clip.timelineStartTicks && playheadTicks < target.clip.timelineStartTicks + target.clip.timelineDurationTicks) || null;
}

export function findFirstVideoTarget(timeline: TimelineDocument | undefined) {
  return videoTargets(timeline)[0] || null;
}

export function findNextVideoTarget(timeline: TimelineDocument | undefined, clipId: string) {
  const targets = videoTargets(timeline);
  const index = targets.findIndex((target) => target.clip.id === clipId);
  return index >= 0 ? targets[index + 1] || null : null;
}
