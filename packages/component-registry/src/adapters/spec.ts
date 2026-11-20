import type { Library } from "../schema.ts";

export interface Entry {
  slug: string;
  name: string;
  category: string;
  description: string;
  paths: string[];
  documentationUrl: string;
  demoUrl?: string;
  packageManifest?: string;
  capabilities?: string[];
  visualTags?: string[];
  interactionTags?: string[];
}

export interface Adapter {
  id: string;
  name: string;
  description: string;
  website: string;
  repository: string;
  defaultBranch: string;
  documentation: string;
  framework: Library["framework"];
  styling: string[];
  commit: string;
  packageManifest?: string;
  aliasRoot?: string;
  licenseFile?: string;
  paidExtensions?: string;
  entries: Entry[];
}
