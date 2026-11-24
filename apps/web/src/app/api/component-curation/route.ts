import { listComponents, listLibraries } from "@ui-lab/component-registry";
import { getSourceAudit } from "@ui-lab/component-registry/coverage";
import { curatedEntries, gallerySummary, originalShowcaseEntries, publicReferenceEntries } from "../../components/catalog";
import { curationLabels } from "../../components/curation-types";

export const runtime = "nodejs";

export function GET() {
  const registry = curatedEntries();
  const references = publicReferenceEntries();
  const originals = originalShowcaseEntries();
  const entries = [...registry, ...references, ...originals];
  const components = new Map(listComponents().map((component) => [component.id, component]));
  const audits = new Map(listLibraries().map((library) => [library.id, getSourceAudit(library.id, library.sourceCommit)]));
  const countBy = (keys: string[]) => keys.reduce<Record<string, number>>((counts, key) => {
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {});
  return Response.json({
    summary: {
      ...gallerySummary(entries, registry.length),
      curated: Object.fromEntries(Object.keys(curationLabels).map((status) =>
        [status, entries.filter(({ curation }) => curation.curationStatus === status).length])),
      registryCurated: countBy(registry.map(({ curation }) => curation.curationStatus)),
      featuredQuality: countBy(entries.filter(({ curation }) => curation.curationStatus === "FEATURED_SHOWCASE")
        .map(({ preview }) => String(preview.qualityLevel))),
      quality: countBy(entries.map(({ preview }) => String(preview.qualityLevel))),
      license: countBy(registry.map(({ licenseStatus }) => licenseStatus)),
      publicReferenceCount: references.length,
      originalCount: originals.length,
    },
    entries: entries.map(({ id, name, docs, curation, preview, sourceAccess, license, library, libraryId, componentType, dependencies }) => {
      const component = components.get(id);
      const source = component && audits.get(component.libraryId)?.items.find(({ slug }) => id.split("/")[1] === slug);
      return {
        id, name, docs, library, componentId: id, componentName: name, sourceLibrary: libraryId, componentType, provenance: component ? "registry" : preview.sourceKind === "UI_LAB_ORIGINAL" ? "original" : "public-demo", curation, preview, sourceAccess, license,
        dependencies, declaredDependencies: source?.declaredDependencies ?? null,
        pinnedCommit: component?.sourceCommit ?? null, catalogueStatus: source?.status ?? null,
        licenseEvidence: component?.license.evidence ?? [],
        listedDemo: component?.demoUrl ?? preview.referenceDemoUrl,
        implementationLocated: Boolean(source?.sourcePath),
      };
    }),
  });
}
