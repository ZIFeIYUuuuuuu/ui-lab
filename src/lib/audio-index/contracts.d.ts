export declare const AUDIO_INDEX_MODEL = "qwen3-asr-flash-filetrans";
export declare const AUDIO_INDEX_PROFILE = "audio-index-v1";
/**
 * `AudioIndexJob.status` is intentionally a String in Prisma because the
 * queue predates the outcome taxonomy. Keep the legal values central so
 * workers and coordinators do not collapse a proven silent clip into a
 * provider outage.
 */
export declare const AUDIO_INDEX_PENDING_STATUSES: readonly ["queued", "leased", "running"];
export declare const AUDIO_INDEX_TERMINAL_STATUSES: readonly ["succeeded", "no_speech", "no_audio", "provider_failed", "failed", "retryable_failed", "blocked", "disabled"];
export type AudioIndexTerminalStatus = (typeof AUDIO_INDEX_TERMINAL_STATUSES)[number];
/**
 * A transient provider/network failure may be retried, but only a bounded
 * number of times. The parent AudioIndexJob becomes `retryable_failed` after
 * the third claimed attempt; its attempt ledger still records the original
 * failure code for each call.
 */
export declare const AUDIO_INDEX_MAX_ATTEMPTS = 3;
export declare const AUDIO_INDEX_RETRY_BACKOFF_BASE_MS = 1000;
export declare const AUDIO_INDEX_RETRY_BACKOFF_MAX_MS = 60000;
export declare const AUDIO_INDEX_RETRY_EXHAUSTED_CODE = "max_attempts_exceeded";
export declare function audioIndexRetryAfterMs(attemptCount: number): number;
export declare function isAudioIndexPendingStatus(status: string): boolean;
export declare function isAudioIndexTerminalStatus(status: string): boolean;
export declare function hasTrustedAudioTranscript(status: string): status is "succeeded";
export type TranscriptSegment = Readonly<{
    ordinal: number;
    beginTimeMs: number;
    endTimeMs: number;
    text: string;
    language: string | null;
}>;
export type AudioTranscriptionResult = Readonly<{
    kind: "transcript";
    taskId: string;
    providerRequestId: string | null;
    responseSha256: string;
    segments: readonly TranscriptSegment[];
}>;
/** A successful, auditable ASR outcome with no usable speech to index. */
export type AudioNoSpeechResult = Readonly<{
    kind: "no_speech";
    taskId: string;
    providerRequestId: string | null;
    responseSha256: string;
    reason: string;
}>;
export type AudioTranscriptionOutcome = AudioTranscriptionResult | AudioNoSpeechResult;
export type AudioProviderFailureDetails = Readonly<{
    taskId?: string;
    providerRequestId?: string | null;
    responseSha256?: string;
}>;
export declare class AudioIndexError extends Error {
    readonly code: string;
    readonly retryable: boolean;
    readonly provider?: AudioProviderFailureDetails;
    constructor(code: string, message: string, retryable?: boolean, provider?: AudioProviderFailureDetails);
}
export declare function parseQwenFiletransResponse(raw: string, taskId: string, providerRequestId: string | null): AudioTranscriptionOutcome;
export declare function millisecondsToPts(milliseconds: number, timeBase: Readonly<{
    numerator: number;
    denominator: number;
}>): bigint;
