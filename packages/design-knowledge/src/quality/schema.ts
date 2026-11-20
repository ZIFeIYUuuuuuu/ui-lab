import type { EvidenceLevel } from "../schemas/index.ts";

export type Inference = Exclude<EvidenceLevel, "ORIGINAL_PRACTICE">;
export type VerificationStatus = "PENDING_REVIEW" | "VERIFIED" | "REJECTED";

/** Editorial analysis uses the parent entry's verified sourceReferences. */
export interface DesignAnalysis {
  evidenceLevel: Inference;
  designRationale: {
    problemBeingSolved: string;
    designReasoning: string;
    expectedOutcome: string;
  };
  tradeOffs: {
    advantages: string[];
    disadvantages: string[];
    implementationCost: string;
    structuralConstraints: string[];
    performanceRisks: string[];
    accessibilityRisks: string[];
  };
  applicability: {
    suitableScenarios: string[];
    unsuitableScenarios: string[];
    prerequisites: string[];
    componentTypes: string[];
    projectConstraints: string[];
  };
}
