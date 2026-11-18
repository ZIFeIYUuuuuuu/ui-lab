import type { DesignQualitySignal, RepairTarget } from "./types";
export interface DesignRepairDirective {
    shouldRepair: boolean;
    targets: RepairTarget[];
    instructions: string[];
}
export declare function deriveQualitySignal(input: {
    status: string;
    result?: Record<string, unknown>;
    detail?: string;
    hardFailures?: string[];
}): DesignQualitySignal;
export declare function qualityStepToSignal(step: string, detail?: string): DesignQualitySignal | null;
export declare function combineQualitySignals(signals: DesignQualitySignal[]): DesignQualitySignal;
export declare function buildRepairDirective(signal: DesignQualitySignal): DesignRepairDirective;
