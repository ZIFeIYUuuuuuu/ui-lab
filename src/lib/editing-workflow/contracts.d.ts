export declare const EDITING_WORKFLOW_MODES: readonly ["short_drama", "variety_show"];
export type EditingWorkflowMode = (typeof EDITING_WORKFLOW_MODES)[number];
export type EditingWorkflowDefinition = Readonly<{
    mode: EditingWorkflowMode;
    version: string;
    enabled: boolean;
    input: Readonly<{
        storySpec: "required";
        assetGrounding: "optional";
    }>;
    execution: Readonly<{
        analysisProxyProfile: string;
        overviewProfile: OverviewProfile;
        detailProfile: OverviewProfile;
        secondPassEnabled: boolean;
        secondPassBudget: Readonly<{
            /** Baseline selector allowance; the run planner may expand it to the deterministic worst case while the Run ledger remains the hard cap. */
            maxSelectionProviderCalls: number;
            maxAnalysisWindows: number;
            maxProviderCalls: number;
            maxAssetComparisons: number;
            maxBillableVideoSeconds: number;
            maxElapsedMs: number;
            maxSelectedAssetProfiles: number;
            maxConfirmedAssetLinks: number;
            maxLinksPerAsset: number;
        }>;
        evidenceCoverage: "verify";
        /** Fraction of must-show beats that need a verified selected candidate. */
        minimumMustShowCoverage: number;
    }>;
    output: Readonly<{
        width: number;
        height: number;
        audioTrackCount: number;
    }>;
}>;
export declare class EditingWorkflowError extends Error {
    readonly code: "editing_workflow_unknown" | "editing_workflow_disabled" | "editing_workflow_version_mismatch";
    constructor(code: EditingWorkflowError["code"], message: string);
}
import type { OverviewProfile } from "@/lib/visual-inventory/contracts";
