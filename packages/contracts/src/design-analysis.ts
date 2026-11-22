export interface DesignAnalysisRequest {
  projectId: string;
  componentId: string;
  goal: string;
  componentType?: "card" | "button" | "drawer" | "dialog";
}

export interface DesignCitation {
  id: string;
  attribution: "ORIGINAL_PRACTICE" | "PRINCIPLE_DERIVED" | "AI_EXPLORATION";
}

export interface DesignToolCall {
  id: string;
  tool: string;
  status: string;
  durationMs: number | null;
  evidenceIds: string[];
  errorCode?: string;
}

export interface DesignAnalysisResult {
  version: string;
  component: { name: string; relativePath: string; line?: number; contentHash: string };
  assessment: string;
  motionRecommendation: "static" | "conditional" | "motion";
  options: Array<{
    title: string;
    attribution: Exclude<DesignCitation["attribution"], "ORIGINAL_PRACTICE">;
    recommendation: string;
    rationale: string;
    applicability: string;
    tradeOffs: string;
    validation: string;
    citations: DesignCitation[];
  }>;
  rejected: string[];
  unknowns: string[];
  evidence: Array<{ id: string; title: string; reviewStatus?: string; locations: unknown[] }>;
  calls: DesignToolCall[];
}
