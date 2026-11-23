import type { MapGuidance } from "../map.ts";
import type { BookReference, BookSource } from "../book/schema.ts";
export type { BookSource, BookEvidence, BookReference } from "../book/schema.ts";
import type { DesignAnalysis, Inference } from "../quality/schema.ts";
export type { DesignAnalysis, VerificationStatus } from "../quality/schema.ts";

export type EvidenceLevel = "ORIGINAL_PRACTICE" | "PRINCIPLE_DERIVED" | "AI_EXPLORATION";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type Verification = "article" | "public-index" | "publisher-demo";

export interface Source {
  sourceId: string;
  name: string;
  website: string;
  author: string;
  category: string[];
  articleIndexUrl: string;
  collectionStrategy: string;
  licenseStatus: "NO_ARTICLE_REUSE_LICENSE_VERIFIED";
  contentPolicy: "references-and-original-notes";
  enabled: boolean;
  lastScannedAt: string | null;
}

export interface ArticleSection {
  id: string;
  heading: string;
  level: number;
  parentId: string | null;
  locator: string;
  verification: Verification;
  contentHash: string;
  version: number;
  componentTypes: string[];
  imageCount: number | null;
  codeExampleCount: number | null;
  demoUrls: string[];
  demoCount: number | null;
}

export interface Article {
  id: string;
  sourceId: string;
  url: string;
  title: string;
  author: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
  access: "parsed" | "references-only" | "unavailable";
  contentHash: string;
  previousHash: string | null;
  version: number;
  changedSectionIds: string[];
  sections: ArticleSection[];
}

export interface ArticleReference {
  sourceType?: "ARTICLE";
  sourceId: string;
  articleId: string;
  articleUrl: string;
  author: string;
  section: string;
  sectionId: string;
  locator: string;
  verification: Verification;
  sectionHash: string;
  extractedAt: string;
  evidenceLevel: EvidenceLevel;
}

export type SourceReference = ArticleReference | BookReference;

export interface ExtractionRecord {
  id: string;
  name: string;
  componentTypes: string[];
  sourceComponentTypes?: string[];
  sourceReferences: SourceReference[];
  evidenceLevel: EvidenceLevel;
  /** Older snapshots have no editorial analysis or per-field evidence overrides. */
  analysis?: DesignAnalysis;
  mapGuidance?: MapGuidance;
  fieldEvidenceLevels?: Record<string, Inference>;
  version: number;
  contentHash: string;
  review: { status: ReviewStatus; reviewedAt: string | null; note: string | null };
}

export interface Principle extends ExtractionRecord {
  kind: "principle";
  description: string;
  rationale: string;
  applicableScenarios: string[];
  unsuitableScenarios: string[];
  relatedComponents: string[];
}

export interface Pattern extends ExtractionRecord {
  kind: "pattern";
  description: string;
  patternDomain?: "visual";
  visualCharacteristics: string[];
  interactionCharacteristics: string[];
  applicableScenarios: string[];
  constraints: string[];
}

export interface Interaction extends ExtractionRecord {
  kind: "interaction";
  trigger: string;
  behavior: string;
  animation: string | null;
  timing: string | null;
  easing: string | null;
  implementationTechniques: string[];
  accessibility: string[];
  performanceConstraints: string[];
}

export interface Technique extends ExtractionRecord {
  kind: "technique";
  technology: string;
  description: string;
  codeReference: string | null;
  dependencies: string[] | null;
  limitations: string[];
}

export interface DesignRecipe extends ExtractionRecord {
  kind: "recipe";
  targetComponent: string;
  targetScenario: string;
  principles: string[];
  patterns: string[];
  interactions: string[];
  techniques: string[];
  constraints: string[];
  accessibilityRules: string[];
  implementationHints: string[];
  confidence: "high" | "medium" | "low";
  qualityRules?: string[];
}

export interface QualityRule extends ExtractionRecord {
  kind: "quality-rule";
  check: string;
  mode: "measurement" | "inspection";
  limitations: string[];
}

export type Knowledge = Principle | Pattern | Interaction | Technique | DesignRecipe | QualityRule;

export interface KnowledgeRelation {
  from: string;
  to: string;
  kind: "references" | "component-type" | "registry-example";
  reason: string;
  evidenceLevel: EvidenceLevel;
}

export interface CollectionFailure {
  sourceId: string;
  url: string;
  stage: "index" | "article" | "reference";
  reason: string;
}

export interface SourceCoverage {
  sourceId: string;
  discovered: number;
  parsed: number;
  referencesOnly: number;
  unavailable: number;
  retained: number;
}

export interface KnowledgeSnapshot {
  schemaVersion: 1;
  collectedAt: string | null;
  sources: Source[];
  articles: Article[];
  books?: BookSource[];
  knowledge: Knowledge[];
  relations: KnowledgeRelation[];
  failures: CollectionFailure[];
  skippedKnowledgeIds: string[];
  coverage: SourceCoverage[];
}
