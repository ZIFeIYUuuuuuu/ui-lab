export type LicenseStatus =
  | "OPEN_SOURCE"
  | "OPEN_CORE_PAID_EXTENSIONS"
  | "FREE_RESTRICTED"
  | "COMMERCIAL_ONLY"
  | "UNKNOWN";

export type LicenseId =
  | "MIT" | "Apache-2.0" | "BSD-2-Clause" | "BSD-3-Clause"
  | "GPL" | "AGPL" | "Commons Clause" | "Commercial" | "Custom" | "Unknown";

export interface LicenseEvidence {
  kind: "license-file" | "source-review" | "public-terms" | "package-metadata";
  url: string;
  checkedAt: string;
  path?: string;
  sha256?: string;
  note?: string;
}

export interface License {
  id: LicenseId;
  status: LicenseStatus;
  evidence: LicenseEvidence[];
}

export interface Library {
  id: string;
  name: string;
  description: string;
  website: string;
  repository: string;
  defaultBranch: string;
  license: License;
  framework: string;
  styling: string[];
  documentation: string;
  version: string | null;
  sourceCommit: string;
  lastScannedAt: string;
}

export interface SourceFile {
  path: string;
  url: string;
  sha256: string;
}

export interface Dependency {
  name: string;
  kind: "npm" | "local";
  license: License;
  /** Latest inspected npm version, independent of the version used by the component. */
  evidenceVersion?: string;
}

export interface ComponentProp {
  name: string;
  type: string;
  required: boolean;
  declaredIn: string;
}

export interface Variant {
  name: string;
  options: string[];
  declaredIn: string;
}

export interface Component {
  id: string;
  name: string;
  libraryId: string;
  category: string;
  description: string;
  capabilities: string[];
  visualTags: string[];
  interactionTags: string[];
  framework: string;
  styling: string[];
  dependencies: Dependency[];
  exports: string[];
  props: ComponentProp[] | null;
  variants: Variant[] | null;
  sourceFiles: SourceFile[];
  documentationUrl: string;
  demoUrl: string | null;
  licenseStatus: LicenseStatus;
  license: License;
  sourceAccess: "allowed" | "metadata-only";
  sourceAccessReason?: string;
  upstreamVersion: string | null;
  sourceCommit: string;
  lastScannedAt: string;
}

export interface RegistrySnapshot {
  schemaVersion: 1;
  libraries: Library[];
  components: Component[];
}
