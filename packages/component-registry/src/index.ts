import collected from "../../../knowledge/component-libraries/registry.json" with { type: "json" };
import { normalizeComponentType } from "./relationships.ts";
import { getSourceAudit } from "./discovery/coverage.ts";
import { describeRights } from "./discovery/rights.ts";
import { mayReturnSource } from "./license.ts";
import type { Component, LicenseStatus, RegistrySnapshot } from "./schema.ts";
import { blobUrl, fetchText, rawFile, sha256 } from "./upstream.ts";

export type * from "./schema.ts";
export { componentGroup, componentGroups, type ComponentGroup } from "./groups.ts";
export { normalizeComponentType } from "./relationships.ts";
export { describeRights, type LicenseClass } from "./discovery/rights.ts";
export { capabilityGroups } from "./tags.ts";

const snapshot = collected as RegistrySnapshot;
const byLibrary = new Map(snapshot.libraries.map((record) => [record.id, record]));
const byId = new Map(snapshot.components.map((record) => [record.id, record]));

export interface ComponentFilter {
  query?: string;
  libraryId?: string;
  category?: string;
  capabilities?: string[];
  framework?: string;
  styling?: string;
  licenseStatus?: LicenseStatus;
  limit?: number;
}

export function listLibraries() {
  return structuredClone(snapshot.libraries);
}

export function listComponents() {
  return structuredClone(snapshot.components);
}

export function getLibrary(id: string) {
  return structuredClone(byLibrary.get(id));
}

export function getComponent(id: string) {
  return structuredClone(byId.get(id));
}

export function getComponentLicenseReview(id: string) {
  const component = byId.get(id);
  if (!component) return undefined;
  const audit = getSourceAudit(component.libraryId, component.sourceCommit);
  const notice = component.license.evidence.find(({ kind }) => kind === "license-file");
  return {
    ...describeRights(component.license.id, component.licenseStatus, component.sourceAccess === "allowed"),
    licenseId: component.license.id, licenseName: component.license.id,
    licenseUrl: notice?.url ?? audit?.license.url ?? null,
    sourceFile: component.sourceAccess === "allowed" ? component.sourceFiles[0]?.path ?? null : null,
    copyrightNotice: audit?.license.copyrightNotice ?? null,
  };
}

export function componentRelationships(id: string) {
  const component = byId.get(id);
  if (!component) return undefined;
  const componentType = normalizeComponentType(id.split("/")[1], component.category);
  return {
    componentType, implementationFamily: component.libraryId,
    behaviorCapabilities: [...component.interactionTags], designCapabilities: [...new Set([...component.visualTags, ...component.capabilities])],
    relatedComponents: snapshot.components
      .filter((other) => other.libraryId !== component.libraryId && normalizeComponentType(other.id.split("/")[1], other.category) === componentType)
      .map((other) => other.id),
  };
}

export function searchComponents(filter: ComponentFilter = {}): Component[] {
  const query = filter.query?.trim().toLowerCase();
  const terms = query?.split(/\s+/) ?? [];
  const limit = Number.isFinite(filter.limit) ? Math.min(snapshot.components.length, Math.max(1, Math.floor(filter.limit!))) : 50;
  return structuredClone(snapshot.components.flatMap((component) => {
    const tags = new Set([...component.capabilities, ...component.visualTags, ...component.interactionTags]);
    if ((filter.libraryId && component.libraryId !== filter.libraryId)
      || (filter.category && component.category !== filter.category.toLowerCase())
      || filter.capabilities?.some((tag) => !tags.has(tag.toLowerCase()))
      || (filter.framework && component.framework.toLowerCase() !== filter.framework.toLowerCase())
      || (filter.styling && !component.styling.some((style) => style.toLowerCase() === filter.styling?.toLowerCase()))
      || (filter.licenseStatus && component.licenseStatus !== filter.licenseStatus)) return [];

    const name = component.name.toLowerCase();
    const searchable = [component.id, name, component.description, component.category, ...tags].join(" ").toLowerCase();
    if (terms.some((term) => !searchable.includes(term))) return [];
    return [{ component, score: name === query ? 2 : query && name.includes(query) ? 1 : 0 }];
  }).sort((a, b) => b.score - a.score || a.component.id.localeCompare(b.component.id))
    .slice(0, limit).map(({ component }) => component));
}

export type SourceResult =
  | { status: "not-found" }
  | { status: "metadata-only"; documentationUrl: string; licenseStatus: LicenseStatus; reason: string }
  | {
    status: "available";
    componentId: string;
    sourceCommit: string;
    files: Array<{ path: string; url: string; content: string; sha256: string }>;
    notices: Array<{ url: string; content: string }>;
  };

export async function readComponentSource(id: string, options: { request?: typeof fetch } = {}): Promise<SourceResult> {
  const component = byId.get(id);
  if (!component) return { status: "not-found" };
  const library = byLibrary.get(component.libraryId);
  if (!library || library.sourceCommit !== component.sourceCommit) throw new Error("Registry provenance is invalid.");
  const { repository, sourceCommit } = library;
  const notices = component.license.evidence.flatMap((record) =>
    record.kind === "license-file" && record.path && record.sha256
      ? [{ path: record.path, url: record.url, sha256: record.sha256 }] : []);
  const reviewed = component.sourceFiles.every((file) => component.license.evidence.some((record) =>
    record.kind === "source-review" && record.path === file.path && record.sha256 === file.sha256));
  if (component.sourceAccess !== "allowed" || !mayReturnSource(component.license.id, component.licenseStatus)
    || component.licenseStatus !== component.license.status || !component.sourceFiles.length || !notices.length || !reviewed
    || component.dependencies.some((dependency) => !mayReturnSource(dependency.license.id, dependency.license.status))) {
    return {
      status: "metadata-only", documentationUrl: component.documentationUrl, licenseStatus: component.licenseStatus,
      reason: component.sourceAccessReason ?? "当前记录仅提供元数据和官方文档。",
    };
  }

  async function readPinned(file: { path: string; url: string; sha256: string }) {
    if (file.url !== blobUrl(repository, sourceCommit, file.path)) throw new Error("Registry provenance is invalid.");
    const content = await fetchText(rawFile(repository, sourceCommit, file.path), { request: options.request });
    if (sha256(content) !== file.sha256) throw new Error("Upstream content did not match its indexed SHA-256.");
    return { ...file, content };
  }

  const [files, noticeFiles] = await Promise.all([
    Promise.all(component.sourceFiles.map(readPinned)), Promise.all(notices.map(readPinned)),
  ]);
  return { status: "available", componentId: component.id, sourceCommit, files, notices: noticeFiles.map(({ url, content }) => ({ url, content })) };
}
