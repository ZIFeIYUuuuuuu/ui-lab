import { getComponent, getLibrary, readComponentSource, type Component, type LicenseId } from "@ui-lab/component-registry";
import type { ScanResult } from "@ui-lab/contracts";
import { loadDesignKnowledge, mapClaim, mapTopic, type Knowledge } from "@ui-lab/design-knowledge";
import { loadInteractionRecipes } from "@ui-lab/design-knowledge/recipes";
import { analyzeDirections, loadKnowledgeSearch, projectContext, type ProjectContext } from "@ui-lab/knowledge-search";
import { ToolError, type ToolHandlers, type ToolInputs } from "./contracts.ts";

const key = (value: string) => value.trim().toLowerCase();
const allows = (filters: string[] | undefined, values: string[]) =>
  !filters?.length || filters.some((term) => values.some((value) => key(value) === key(term)));
const hasTags = (tags: string[] | undefined, values: string[]) =>
  !tags?.length || tags.every((term) => values.some((value) => key(value) === key(term)));

function componentById(id: string) {
  const component = getComponent(id);
  if (!component) throw new ToolError("NOT_FOUND", "Registry component ID not found.");
  return component;
}

function publicLicense(component: Component) {
  if (component.sourceAccess === "allowed") return component.license;
  return { ...component.license, evidence: component.license.evidence.filter(({ kind }) => kind !== "source-review") };
}

function declaredContext(manifest: Extract<ToolInputs["check_component_compatibility"], { projectManifest: unknown }>["projectManifest"]): ProjectContext {
  return {
    componentId: "", componentName: "", componentType: null, purpose: "unknown", purposeBasis: "unknown",
    businessDescription: null, frameworks: manifest.frameworks ?? [], styling: manifest.styling ?? [],
    declaredDependencies: Object.entries(manifest.dependencies ?? {}).map(([name, version]) => ({ name, version })),
    observedImports: [], observations: [], inferences: [], unknowns: ["Caller-declared manifest; no installed dependencies or runtime behavior verified."],
  };
}

function knowledgeDetails(item: Knowledge) {
  return {
    rationale: item.analysis?.designRationale ?? (item.kind === "principle" ? item.rationale : null),
    tradeOffs: item.analysis?.tradeOffs ?? null,
    applicability: item.analysis?.applicability ?? ("applicableScenarios" in item ? item.applicableScenarios : null),
    confidence: item.kind === "recipe" ? item.confidence : null,
    sourceClaim: item.evidenceLevel === "ORIGINAL_PRACTICE" ? mapClaim(item) : null,
    topic: mapTopic(item),
    ...(item.mapGuidance ? { designGuidance: { evidenceLevel: "PRINCIPLE_DERIVED", ...item.mapGuidance } } : {}),
  };
}

export function createHandlers(report?: ScanResult, selectedId?: string) {
  let search: ReturnType<typeof loadKnowledgeSearch> | undefined;
  let knowledge: ReturnType<typeof loadDesignKnowledge> | undefined;
  let interactionRecipes: ReturnType<typeof loadInteractionRecipes> | undefined;
  const index = () => search ??= loadKnowledgeSearch();
  const design = () => knowledge ??= loadDesignKnowledge();
  const interactions = () => interactionRecipes ??= design().then(loadInteractionRecipes);

  function authorized(projectId: string) {
    if (!report || report.projectId !== projectId) throw new ToolError("FORBIDDEN", "No authorized project scan for this ID.");
    return report;
  }

  return {
    async search_components(input) {
      const engine = await index();
      const { hits, semantic } = await engine.searchHybrid({
        text: input.query, kinds: ["component"], componentType: input.category, capabilities: input.capabilities,
        styling: input.styling, limit: 100,
      });
      const results = hits.flatMap((hit) => {
        const component = getComponent(hit.record.id);
        if (!component || !allows(input.framework, [component.framework])
          || !allows(input.licenseFilter, [component.license.id, component.licenseStatus])
          || !hasTags(input.visualTags, component.visualTags) || !hasTags(input.interactionTags, component.interactionTags)) return [];
        return [{
          componentId: component.id, name: component.name, category: component.category,
          library: getLibrary(component.libraryId)?.name, description: component.description,
          capabilities: component.capabilities, visualTags: component.visualTags, interactionTags: component.interactionTags,
          framework: component.framework, styling: component.styling, dependencies: component.dependencies,
          licenseStatus: component.licenseStatus, sourceAccess: component.sourceAccess,
          sourceUrl: component.sourceAccess === "allowed" ? component.sourceFiles[0]?.url : null,
          officialDocumentationUrl: component.documentationUrl, demoUrl: component.demoUrl,
          relevanceScore: hit.score, reasons: hit.reasons, compatibilitySummary: hit.compatibility,
        }];
      }).slice(0, input.limit);
      return { results, semantic };
    },
    get_component({ componentId }) {
      const component = componentById(componentId);
      return { ...component, license: publicLicense(component), sourceFiles: component.sourceAccess === "allowed" ? component.sourceFiles : [],
        library: getLibrary(component.libraryId) };
    },
    async get_component_source({ componentId, filePath, includeDependencies }, signal) {
      const component = componentById(componentId);
      if (filePath && (!component.sourceFiles.some(({ path }) => path === filePath) || component.sourceAccess !== "allowed")) {
        if (component.sourceAccess === "allowed") throw new ToolError("FORBIDDEN", "File path must exactly match an audited Registry path.");
      }
      const result = await readComponentSource(componentId, {
        request: (input, init) => fetch(input, { ...init, signal: AbortSignal.any(init?.signal ? [signal, init.signal] : [signal]) }),
      }).catch(() => { throw new ToolError("UNAVAILABLE", "Pinned source or license notice could not be fetched or verified."); });
      if (result.status === "not-found") throw new ToolError("NOT_FOUND", "Registry component ID not found.");
      if (result.status === "metadata-only") return { status: result.status, restrictionReason: result.reason,
        licenseStatus: result.licenseStatus, officialDocumentationUrl: result.documentationUrl };
      return { ...result, files: filePath ? result.files.filter(({ path }) => path === filePath) : result.files,
        upstreamProject: getLibrary(component.libraryId)?.name, officialDocumentationUrl: component.documentationUrl,
        licenseStatus: component.licenseStatus, license: component.license,
        ...(includeDependencies ? { dependencies: component.dependencies, dependencySourcePolicy: "Registry dependency metadata only." } : {}) };
    },
    async search_design_knowledge(input) {
      const [engine, linked] = await Promise.all([index(), interactions()]);
      const sources = new Map((await design()).sources().map((source) => [source.sourceId, source]));
      const books = new Map((await design()).books().map((book) => [book.sourceId, book]));
      const { hits, semantic } = await engine.searchHybrid({
        text: input.query, componentType: input.componentType, sourceIds: input.sourceIds, evidenceLevels: input.evidenceLevels,
        kinds: input.knowledgeKinds ?? ["article", "book", "principle", "pattern", "interaction", "technique", "recipe", "quality-rule"],
        limit: input.limit,
      });
      return { semantic, results: hits.map(({ record, reasons, score }) => {
        const original = engine.get(record.id);
        const details = original && !["article", "book", "component", "library"].includes(original.kind)
          ? knowledgeDetails(original.value as Knowledge) : {};
        const locations = record.provenance.flatMap((entry): object[] => {
          if (entry.type === "knowledge") {
            const ref = entry.reference;
            if (ref.sourceType === "BOOK") {
              const book = books.get(ref.sourceId);
              return [{ sourceName: book?.title, sourceUrl: sources.get(ref.sourceId)?.website ?? null,
                author: ref.author, chapter: book?.chapterIndex.find(({ id }) => id === ref.chapterId)?.title ?? ref.chapterId,
                printedPage: ref.printedPage, pdfPage: ref.pdfPage, evidenceId: ref.evidenceReference, locator: ref.locator }];
            }
            return [{ sourceName: sources.get(ref.sourceId)?.name, sourceUrl: ref.articleUrl, author: ref.author,
              section: ref.section, locator: ref.locator }];
          }
          if (entry.type === "article") return [{ sourceName: sources.get(entry.sourceId)?.name, sourceUrl: entry.url, author: entry.author }];
          if (entry.type === "book") return [{ sourceName: books.get(entry.sourceId)?.title, author: entry.authors }];
          return [];
        });
        return { knowledgeId: record.id, title: record.name, description: record.summary, knowledgeType: record.kind,
          sourceIds: record.sourceIds, locations, sourceReferences: record.provenance, evidenceLevel: record.evidenceLevel,
          reviewStatus: record.reviewStatus, interactionRecipeIds: linked.forKnowledge(record.id), ...details, relevanceScore: score, reasons };
      }) };
    },
    async get_design_recipe({ recipeId, componentType, registryComponentId }) {
      const engine = await design();
      const catalog = await index();
      const recipe = engine.search({ kind: "recipe", componentType, registryComponentId }).find((item) => item.id === recipeId);
      if (!recipe || recipe.kind !== "recipe" || catalog.get(recipeId)?.kind !== "recipe") throw new ToolError("NOT_FOUND", "Design recipe not found for the supplied filters.");
      const usable = new Map(engine.search().filter(({ id }) => catalog.get(id)).map((item) => [item.id, item]));
      const expand = (ids: string[] = []) => ids.flatMap((id) => {
        const item = usable.get(id);
        return item ? [item] : [];
      });
      return { ...recipe, recipeId, ...knowledgeDetails(recipe), designPrinciples: expand(recipe.principles),
        patterns: expand(recipe.patterns), interactions: expand(recipe.interactions), techniques: expand(recipe.techniques),
        qualityRules: expand(recipe.qualityRules), unsuitableScenarios: recipe.analysis?.applicability.unsuitableScenarios ?? [],
        relations: engine.relations(recipeId).filter(({ from, to, kind }) =>
          kind === "component-type" || (usable.has(from) && (usable.has(to) || !!getComponent(to)))),
        reviewStatus: recipe.verificationStatus };
    },
    async search_interaction_recipes(input) {
      const engine = await interactions();
      return { results: engine.search(input).map(({ id, name, goal, componentType, status, sourceReferences, implementation, qualityEvaluation }) =>
        ({ recipeId: id, name, goal, componentType, status, sourceReferences, implementation, qualityEvaluation })) };
    },
    async get_interaction_recipe({ recipeId }) {
      const recipe = (await interactions()).get(recipeId);
      if (!recipe) throw new ToolError("NOT_FOUND", "Interaction recipe not found with usable source evidence.");
      return recipe;
    },
    async check_component_compatibility(input) {
      const component = componentById(input.componentId);
      const engine = await index();
      const context = "projectId" in input ? (() => {
        const scope = authorized(input.projectId);
        const selected = scope.components.find(({ id }) => id === selectedId);
        return selected ? projectContext(scope, { componentId: selected.id })
          : declaredContext({ frameworks: scope.manifest.frameworks, styling: scope.manifest.styling,
            dependencies: Object.fromEntries(scope.manifest.dependencies.flatMap(({ name, version }) => version ? [[name, version]] : [])) });
      })() : declaredContext(input.projectManifest);
      const compatibility = engine.assess(component.id, context);
      const existingDependencies = compatibility.dependencies?.filter(({ status }) => status === "declared" || status === "observed-import") ?? [];
      const missingDependencies = compatibility.dependencies?.filter(({ status }) => status === "not-observed") ?? [];
      const restricted = component.sourceAccess !== "allowed";
      const recommendedIntegrationMode = restricted ? "DESIGN_REFERENCE_ONLY" : ({
        conflict: "BLOCKED", unknown: "DESIGN_REFERENCE_ONLY", adaptation: "ADAPT_EXISTING",
        met: component.libraryId === "shadcn-ui" ? "COPY_SOURCE" : "ADAPT_EXISTING",
        "not-applicable": "DESIGN_REFERENCE_ONLY",
      } as const)[compatibility.status];
      return { componentId: component.id, compatible: compatibility.status === "met" ? true : compatibility.status === "conflict" ? false : null,
        compatibilityScore: ({ met: 1, adaptation: 0.5, conflict: 0, unknown: null, "not-applicable": null })[compatibility.status],
        ...compatibility, existingDependencies, missingDependencies, recommendedIntegrationMode,
        requiredAdaptations: compatibility.status === "adaptation" ? compatibility.reasons : [],
        licenseRestrictions: { license: publicLicense(component), sourceAccess: component.sourceAccess, reason: component.sourceAccessReason },
        versions: ["react", "next", "tailwindcss"].map((name) => ({
          name, declaredRange: context.declaredDependencies.find((item) => item.name === name)?.version ?? null,
          installedVersion: null, requiredUpstreamRange: null,
        })),
        warnings: [...context.unknowns, "Client Component, browser API requirements and style collisions require verification.",
          "Validate keyboard, focus, reduced motion and rendering cost in the actual UI."],
      };
    },
    async analyze_design_options(input) {
      const scope = authorized(input.projectId);
      const matches = scope.components.filter(({ id, name, relativePath }) =>
        (!selectedId || selectedId === id) && (input.componentName === name || input.componentName === id)
        && (!input.componentSource || input.componentSource === relativePath));
      if (matches.length !== 1) throw new ToolError("NOT_FOUND", "Select one component from the authorized scan; use its exact name and relative source path.");
      const licenses = input.projectConstraints?.filter((value) => value.startsWith("license:")).map((value) => value.slice(8) as LicenseId);
      const result = await analyzeDirections(await index(), {
        report: scope, selection: { componentId: matches[0].id, componentType: input.componentType, purpose: input.componentPurpose,
          businessDescription: input.componentUsage }, goal: input.userGoal,
        licenses: licenses?.length ? licenses : undefined,
        allowMotion: !input.projectConstraints?.includes("no-motion"),
      });
      return { ...result, currentDesign: input.currentDesign ?? null, projectConstraints: input.projectConstraints ?? [],
        directions: result.directions.slice(0, input.limit).map((direction) => ({
          ...direction, optionId: direction.id, designDirection: "PRINCIPLE_DERIVED", problemBeingSolved: direction.problem,
          proposedChanges: direction.changes, designRationale: direction.claims,
          visualCharacteristics: direction.changes.visual, interactionCharacteristics: direction.changes.interaction,
          implementationApproach: direction.implementation.mode, relevantComponents: direction.implementation.references,
          sourceReferences: direction.evidence, tradeOffs: direction.tradeoffs, applicability: direction.appliesWhen,
          unsuitableScenarios: direction.unsuitableWhen,
          compatibility: direction.implementation.references.map(({ id, compatibility }) => ({ id, ...compatibility })),
          confidence: direction.evidence.every(({ reviewStatus }) => reviewStatus === "VERIFIED") ? "medium" : "low",
        })) };
    },
  } satisfies Required<ToolHandlers>;
}
