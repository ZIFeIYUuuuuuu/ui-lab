import type { SourceTimeBase } from "./media-time";
import type { SubtitleStyleOverrides } from "@/lib/subtitle-fx/contracts";
export type TimelineTrackKind = "video" | "audio" | "text" | "caption";
export type SourceMediaKind = TimelineTrackKind;
export type FrameIndexStatus = "pending" | "ready" | "not-required";
export type FrameRate = Readonly<{
    numerator: number;
    denominator: number;
}>;
export type SourceMedia = Readonly<{
    id: string;
    kind: SourceMediaKind;
    contentSha256?: string;
    durationTicks: number;
    sourceTimeBase?: SourceTimeBase;
    /** Frame starts plus one final source-out boundary. */
    frameBoundariesPts?: readonly number[];
    /**
     * Video is only eligible for frame-accurate editing after its source PTS
     * boundaries have been indexed. Non-video media explicitly opts out.
     */
    frameIndexStatus: FrameIndexStatus;
    isVariableFrameRate?: boolean;
    isOffline?: boolean;
    isAutomatic?: boolean;
}>;
export type MediaCatalog = Readonly<{
    sources: readonly SourceMedia[];
}>;
export type TimelineClip = Readonly<{
    id: string;
    mediaId: string;
    timelineStartTicks: number;
    timelineDurationTicks: number;
    sourceInPts?: number;
    sourceOutPts?: number;
    /** Present for source audio that must follow a specific video placement. */
    linkedToClipId?: string;
    /** Audio-track gain and fades. They are renderer facts, not browser-only UI state. */
    gainDb?: number;
    fadeInTicks?: number;
    fadeOutTicks?: number;
    /** Independent audio role; table-tennis only permits bgm overlays. */
    audioRole?: "bgm" | "voiceover" | "sfx";
    /** Playback rate applied to the source range. Legacy clips default to 1. */
    playbackRate?: 0.5 | 1;
    /** Optional provenance for an automatically generated replay segment. */
    replayOfClipId?: string;
    replayIndex?: number;
    /** Audio treatment for replay segments only. */
    replayAudioPolicy?: "preserve" | "duck" | "mute";
}>;
export type TimelineSubtitleCueSource = Readonly<{
    transcriptSegmentId?: string;
    sourceMediaId?: string;
    sourceInPts?: number;
    sourceOutPts?: number;
    sourceHash?: string;
}>;
export type TimelineSubtitleCue = Readonly<{
    id: string;
    trackId: string;
    timelineStartTicks: number;
    timelineDurationTicks: number;
    text: string;
    templateId: string;
    styleOverrides: SubtitleStyleOverrides;
    origin: "automatic" | "manual";
    linkedToClipId?: string;
    source?: TimelineSubtitleCueSource;
}>;
export type TimelineSubtitleCuePatch = Readonly<{
    text?: string;
    templateId?: string;
    styleOverrides?: SubtitleStyleOverrides;
    timelineStartTicks?: number;
    timelineDurationTicks?: number;
    linkedToClipId?: string | null;
}>;
export type TimelineTrack = Readonly<{
    id: string;
    kind: TimelineTrackKind;
    name: string;
    locked: boolean;
    clips: readonly TimelineClip[];
}>;
export type ShotId = "hook" | "hero" | "features" | "proof" | "scenario" | "cta";
export type ShotAssignment = Readonly<{
    clipId: string;
    shotId: ShotId;
    confidence: number;
    source: "multimodal-analysis" | "manual";
    rationale: string;
}>;
export type TimelineTransitionPreset = "hard_cut" | "fade" | "fade_white";
export type TimelineTransition = Readonly<{
    id: string;
    trackId: string;
    fromClipId: string;
    toClipId: string;
    preset: TimelineTransitionPreset;
    durationTicks: number;
    origin: "automatic" | "manual";
}>;
export type TimelineEffectPreset = "fade_in" | "fade_out" | "monochrome" | "blur" | "vivid" | "warm" | "cool" | "sepia" | "vignette" | "sharpen";
/** A registered, renderer-safe effect attached to exactly one video clip. */
export type TimelineEffect = Readonly<{
    id: string;
    clipId: string;
    preset: TimelineEffectPreset;
    /** Fade presets use ticks; duration-free presets must carry zero. */
    durationTicks: number;
    origin: "automatic" | "manual";
}>;
export type AudioPolicy = "mute" | "keep" | "duck_under_voiceover" | "mix";
export type TimelineAudioPolicy = Readonly<{
    clipId: string;
    policy: AudioPolicy;
    origin: "automatic" | "manual";
}>;
export type TimelineMetadata = Readonly<{
    tracknetRallyDetection?: Readonly<{
        provider: "tracknet_v3";
        operationId: string;
        detectionDigest: string;
        sourceSnapshotDigest: string;
        sourceMediaIds: readonly string[];
        artifacts: readonly string[];
        rallyCount: number;
    }>;
}>;
export type TimelineDocument = Readonly<{
    timeScale: number;
    outputFps: FrameRate;
    tracks: readonly TimelineTrack[];
    shotAssignments: readonly ShotAssignment[];
    /** Present on v2 snapshots. Optional while legacy command documents coexist. */
    transitions?: readonly TimelineTransition[];
    /** Present on v2 snapshots. Optional while legacy command documents coexist. */
    audioPolicies?: readonly TimelineAudioPolicy[];
    /** Present on v2 snapshots. Legacy revisions default to an empty cue list. */
    subtitleCues?: readonly TimelineSubtitleCue[];
    /** Present on v3 snapshots. Unknown effects are rejected, never ignored. */
    effects?: readonly TimelineEffect[];
    /** Optional immutable provenance for automatic editing operations. */
    metadata?: TimelineMetadata;
}>;
export type TimelineCommand = Readonly<{
    type: "ReplaceClipSource";
    clipId: string;
    mediaId: string;
    sourceInPts: number;
    sourceOutPts: number;
}> | Readonly<{
    type: "AddTrack";
    trackId: string;
    kind: TimelineTrackKind;
    name: string;
}> | Readonly<{
    type: "RemoveTrack";
    trackId: string;
}> | Readonly<{
    type: "AddClip";
    clipId: string;
    trackId: string;
    mediaId: string;
    timelineStartTicks: number;
    sourceInPts?: number;
    sourceOutPts?: number;
    gainDb?: number;
    fadeInTicks?: number;
    fadeOutTicks?: number;
    audioRole?: "bgm" | "voiceover" | "sfx";
    playbackRate?: 0.5 | 1;
    replayOfClipId?: string;
    replayIndex?: number;
    replayAudioPolicy?: "preserve" | "duck" | "mute";
}> | Readonly<{
    type: "ApplyAssembly";
    trackId: string;
    timelineMode?: "preserve" | "clean";
    clips: readonly {
        clipId: string;
        mediaId: string;
        timelineStartTicks: number;
        sourceInPts: number;
        sourceOutPts: number;
        playbackRate?: 0.5 | 1;
        replayOfClipId?: string;
        replayIndex?: number;
        replayAudioPolicy?: "preserve" | "duck" | "mute";
    }[];
}> | Readonly<{
    type: "MoveClips";
    moves: readonly {
        clipId: string;
        targetTrackId: string;
        timelineStartTicks: number;
    }[];
}> | Readonly<{
    type: "MoveClip";
    clipId: string;
    targetTrackId: string;
    timelineStartTicks: number;
}> | Readonly<{
    type: "TrimClip";
    clipId: string;
    edge: "start" | "end";
    timelineTick: number;
}> | Readonly<{
    type: "SplitClip";
    clipId: string;
    timelineTick: number;
    rightClipId: string;
}> | Readonly<{
    type: "RemoveClip";
    clipId: string;
}> | Readonly<{
    type: "DeleteClip";
    clipId: string;
    ripple?: boolean;
}> | Readonly<{
    type: "AddSubtitleCue";
    cue: TimelineSubtitleCue;
}> | Readonly<{
    type: "UpdateSubtitleCue";
    cueId: string;
    changes: TimelineSubtitleCuePatch;
}> | Readonly<{
    type: "RemoveSubtitleCue";
    cueId: string;
}> | Readonly<{
    type: "MaterializeSubtitleCues";
    cues: readonly TimelineSubtitleCue[];
}> | Readonly<{
    type: "AssignShot";
    clipId: string;
    shot: Omit<ShotAssignment, "clipId" | "shotId"> & {
        id: ShotId;
    };
}> | Readonly<{
    type: "ClearShotAssignment";
    clipId: string;
}> | Readonly<{
    type: "SetTransition";
    transitionId: string;
    trackId: string;
    fromClipId: string;
    toClipId: string;
    preset: TimelineTransitionPreset;
    durationTicks: number;
    origin: "automatic" | "manual";
}> | Readonly<{
    type: "RemoveTransition";
    transitionId: string;
}> | Readonly<{
    type: "SetEffect";
    effectId: string;
    clipId: string;
    preset: TimelineEffectPreset;
    durationTicks: number;
    origin: "automatic" | "manual";
}> | Readonly<{
    type: "RemoveEffect";
    effectId: string;
}> | Readonly<{
    type: "SetAudioPolicy";
    clipId: string;
    policy: AudioPolicy;
    origin: "automatic" | "manual";
}> | Readonly<{
    type: "SetAudioClipTreatment";
    clipId: string;
    gainDb: number;
    fadeInTicks: number;
    fadeOutTicks: number;
}> | Readonly<{
    type: "AddReplay";
    clipId: string;
    trackId: string;
    mediaId: string;
    timelineStartTicks: number;
    sourceInPts: number;
    sourceOutPts: number;
    replayOfClipId: string;
    replayIndex: number;
    playbackRate: 0.5;
    replayAudioPolicy?: "preserve" | "duck" | "mute";
}> | Readonly<{
    type: "SetPlaybackRate";
    clipId: string;
    playbackRate: 0.5 | 1;
}>;
