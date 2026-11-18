interface SourceCandidate {
  sourceMediaId: string;
  startSeconds: number;
}

export interface SourceBatchCutInput {
  mode: "sources";
  aspectRatio: "9:16" | "16:9" | "1:1";
  audio: "keep" | "mute";
  limit: number;
  slots: readonly {
    durationSeconds: number;
    candidates: readonly SourceCandidate[];
  }[];
}

export interface BatchCutPreview {
  available: number;
  variants: readonly {
    replacements: readonly (SourceCandidate & {
      clipId: string;
      endSeconds: number;
    })[];
  }[];
  rejected: readonly (SourceCandidate & {
    clipId: string;
    reason: string;
  })[];
}
