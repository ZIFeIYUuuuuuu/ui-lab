import { loadDesignKnowledge } from "../index.ts";
import type { Knowledge } from "../schemas/index.ts";
import { recipes } from "./examples.ts";
import type { InteractionRecipe } from "./schema.ts";

type DesignKnowledge = Awaited<ReturnType<typeof loadDesignKnowledge>>;

export function nextRecipeState(recipe: InteractionRecipe, state: string, event: string) {
  return recipe.machine.transitions.find(([from, on]) => from === state && on === event)?.[2] ?? state;
}

function validateMachine(recipe: InteractionRecipe) {
  const { initial, transitions } = recipe.machine;
  const pairs = new Set(transitions.map(([from, event]) => JSON.stringify([from, event])));
  if (!initial || transitions.length === 0 || pairs.size !== transitions.length) {
    throw new Error(`Invalid state machine for ${recipe.id}`);
  }
  const reached = new Set([initial]);
  const pending = [initial];
  for (const state of pending) {
    for (const [from, , to] of transitions) {
      if (from !== state || reached.has(to)) continue;
      reached.add(to);
      pending.push(to);
    }
  }
  if (transitions.some(([from]) => !reached.has(from))) throw new Error(`Unreachable state in ${recipe.id}`);
}

function attach(recipe: InteractionRecipe, selected: ReadonlyMap<string, Knowledge>) {
  const principle = selected.get(recipe.principleId);
  const pattern = selected.get(recipe.patternId);
  if (principle?.kind !== "principle" || pattern?.kind !== "pattern") return null;
  const references = new Map([...principle.sourceReferences, ...pattern.sourceReferences]
    .map((ref) => [ref.sourceType === "BOOK" ? ref.evidenceReference : `${ref.articleId}/${ref.sectionId}`, ref]));
  const sourceReferences = [...references.values()];
  validateMachine(recipe);
  return {
    ...recipe,
    evidenceLevel: "PRINCIPLE_DERIVED" as const,
    status: recipe.implementation && recipe.browserEvidence ? "BROWSER_VERIFIED" as const : "DRAFT" as const,
    sourceReferences,
    knowledge: { principle, pattern },
    qualityEvaluation: recipe.browserEvidence ? { level: recipe.browserEvidence.level, limitations: recipe.limitations } : null,
  };
}

export async function loadInteractionRecipes(design?: DesignKnowledge) {
  const source = design ?? await loadDesignKnowledge();
  const knowledge = new Map(source.search().filter(source.checkEvidence).map((item) => [item.id, item]));
  const available = recipes.flatMap((recipe) => {
    const item = attach(recipe, knowledge);
    return item ? [item] : [];
  });
  const byId = new Map(available.map((recipe) => [recipe.id, recipe]));
  if (byId.size !== available.length) throw new Error("Duplicate interaction recipe ID");
  return {
    get: (id: string) => structuredClone(byId.get(id)),
    forKnowledge: (id: string) => available.filter((recipe) => recipe.principleId === id || recipe.patternId === id)
      .map((recipe) => recipe.id),
    search({ query, componentType, limit = 10 }: { query?: string; componentType?: string; limit?: number } = {}) {
      const terms = query?.toLowerCase().trim().split(/\s+/u).filter(Boolean) ?? [];
      return structuredClone(available.filter((recipe) => {
        const text = [recipe.id, recipe.name, recipe.goal, recipe.userAction, recipe.componentType, recipe.visualChange,
          recipe.knowledge.principle.name, recipe.knowledge.pattern.name].join(" ").toLowerCase();
        return (!componentType || componentType === recipe.componentType) && terms.every((term) => text.includes(term));
      }).slice(0, limit));
    },
  };
}
