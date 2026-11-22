export interface Project {
  id: string;
  name: string;
  lastOpenedAt?: string;
}

export interface Component {
  id: string;
  projectId: Project["id"];
  name: string;
  relativePath: string;
  exportName?: string;
}

export interface DesignRecipe {
  id: string;
  title: string;
  summary: string;
  sourceUrls: string[];
}

export interface Variant {
  id: string;
  componentId: Component["id"];
  recipeId?: DesignRecipe["id"];
  title: string;
  rationale: string;
}

export interface Experiment {
  id: string;
  projectId: Project["id"];
  variantIds: Variant["id"][];
  savedVariantIds: Variant["id"][];
  appliedVariant?: {
    id: Variant["id"];
    appliedAt: string;
  };
  createdAt: string;
}

export type AgentSession =
  | { status: "disconnected" }
  | { status: "connecting" }
  | { status: "connected"; id: string; connectedAt: string };

export * from "./agent.ts";
export * from "./project-scan.ts";
export * from "./design-analysis.ts";
