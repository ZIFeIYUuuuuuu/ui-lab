import type { DesignRunStatus } from "./types";
export declare function canTransitionDesignRun(from: DesignRunStatus, to: DesignRunStatus): boolean;
export declare function nextTerminalStatus(input: {
    awaitingConfirmation: boolean;
    imageCount: number;
    textCount: number;
    videoPending: boolean;
    lastToolError?: string;
    qualityFailed: boolean;
}): DesignRunStatus;
