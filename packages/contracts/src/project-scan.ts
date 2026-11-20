export type Confidence = "high" | "medium" | "low";
export type Framework = "Next.js" | "React" | "React Router" | "Vite" | "Remix" | "Vue" | "Nuxt" | "Svelte" | "SvelteKit" | "Astro";

export interface SourceLocation {
  relativePath: string;
  line?: number;
  contentHash: string;
  source: "manifest" | "filesystem" | "typescript-ast" | "css-ast";
  confidence: Confidence;
}

export interface ProjectManifest extends SourceLocation {
  name: string;
  rootLabel: string;
  packageManager?: string;
  nodeRequirement?: string;
  frameworks: Framework[];
  languages: string[];
  styling: string[];
  buildTools: string[];
  lockfiles: string[];
  themeProviders: string[];
  themes: string[];
  dependencies: Array<{ name: string; version?: string; category: "ui" | "animation" | "icons" | "styles" | "runtime" | "development" }>;
}

export interface ProjectRoute extends SourceLocation {
  path: string;
  framework: Framework;
}

export interface ComponentProp {
  name: string;
  type: string;
  required: boolean;
}

export interface ComponentUsage extends SourceLocation {
  routes: string[];
}

export type ComponentKind = "custom" | "page" | "third-party" | "native" | "unknown";

export interface ComponentRecord extends SourceLocation {
  id: string;
  name: string;
  kind: ComponentKind;
  props: ComponentProp[];
  variants: Array<{ name: string; options: string[] }>;
  dependencies: string[];
  usageCount: number;
  usages: ComponentUsage[];
  styleSummary: string[];
}

export interface DesignToken extends SourceLocation {
  name: string;
  value: string;
  theme?: string;
  category: "color" | "font" | "space" | "radius" | "shadow" | "other";
}

export interface ScanError {
  code: "invalid-path" | "not-a-project" | "access-denied" | "scan-failed" | "partial-scan" | "codex-failed";
  message: string;
  relativePath?: string;
}

export type CodexScanStatus =
  | { status: "completed"; version: string; platform: string; permissionProfile: string; summary: string }
  | { status: "failed"; error: ScanError };

export interface ScanResult {
  schemaVersion: 1;
  scannedAt: string;
  projectId: string;
  relativePath: ".";
  scanVersion: string;
  manifest: ProjectManifest;
  routes: ProjectRoute[];
  components: ComponentRecord[];
  tokens: DesignToken[];
  filesAnalyzed: number;
  warnings: ScanError[];
  codex?: CodexScanStatus;
}

export interface ProjectSummary {
  id: string;
  name: string;
  rootLabel: string;
  frameworks: Framework[];
  stack: string[];
  authorizedAt: string;
  scannedAt?: string;
  status: "ready" | "scanning" | "completed" | "failed";
  error?: ScanError;
}

export interface ProjectAuthorizationRequest {
  directory: string;
}

export interface ProjectScanRequest {
  projectId: string;
}

export interface ProjectInspection {
  project: ProjectSummary;
  report?: ScanResult;
}
