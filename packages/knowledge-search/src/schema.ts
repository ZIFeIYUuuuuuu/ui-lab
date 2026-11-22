import type { Component, Library, LicenseId, LicenseStatus } from "@ui-lab/component-registry";
import type { Article, BookSource, EvidenceLevel, Knowledge, SourceReference, VerificationStatus } from "@ui-lab/design-knowledge";

export const kinds = ["component", "library", "article", "book", "principle", "pattern",
  "interaction", "technique", "recipe", "quality-rule"] as const;
export type Kind = typeof kinds[number];

export type Provenance =
  | { type: "registry"; sourceId: string; url: string; commit: string }
  | { type: "article"; sourceId: string; articleId: string; url: string; author: string | null; access: Article["access"] }
  | { type: "book"; sourceId: string; authors: string[]; contentHash: string }
  | { type: "knowledge"; reference: SourceReference };

export type CompatibilityStatus = "met" | "adaptation" | "conflict" | "unknown" | "not-applicable";

export interface SearchRecord {
  kind: Kind;
  id: string;
  name: string;
  summary: string;
  componentTypes: string[];
  capabilities: string[];
  frameworks: string[];
  styling: string[];
  sourceIds: string[];
  provenance: Provenance[];
  evidenceLevel: EvidenceLevel | null;
  reviewStatus: VerificationStatus | null;
  license: { id: LicenseId; status: LicenseStatus } | null;
  sourceAccess: Component["sourceAccess"] | null;
}

export interface Query {
  text?: string;
  kinds?: Kind[];
  componentType?: string;
  capabilities?: string[];
  framework?: string;
  styling?: string;
  licenses?: LicenseId[];
  licenseStatuses?: LicenseStatus[];
  sourceIds?: string[];
  evidenceLevels?: EvidenceLevel[];
  reviewStatus?: VerificationStatus;
  requireSource?: boolean;
  limit?: number;
}

export interface Hit {
  record: SearchRecord;
  score: number;
  reasons: string[];
  compatibility: { status: CompatibilityStatus; reasons: string[] };
}

export type OriginalRecord =
  | { kind: "component"; value: Component }
  | { kind: "library"; value: Library }
  | { kind: "article"; value: Article }
  | { kind: "book"; value: BookSource }
  | { kind: Knowledge["kind"]; value: Knowledge & { verificationStatus: VerificationStatus } };
