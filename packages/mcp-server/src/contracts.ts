import { z } from "zod";

const label = z.string().trim().min(1).max(160);
const prose = z.string().trim().min(1).max(2000);
const list = z.array(label).max(20);
const limit = z.number().int().min(1).max(25).default(10);
const componentId = { componentId: label };

export const manifest = z.strictObject({
  frameworks: list.optional(),
  styling: list.optional(),
  dependencies: z.record(label, label).optional(),
});

export const toolContracts = {
  search_components: {
    description: "Search real component and primitive metadata, capabilities, stacks and licenses.",
    schema: z.strictObject({
      query: prose, category: label.optional(), capabilities: list.optional(), framework: list.optional(),
      styling: label.optional(), visualTags: list.optional(), interactionTags: list.optional(),
      licenseFilter: list.optional(), limit,
    }),
  },
  get_component: {
    description: "Look up exact Registry component metadata and provenance.",
    schema: z.strictObject(componentId),
  },
  get_component_source: {
    description: "Read license-cleared, hash-pinned Registry source and notices using the exact audited path.",
    schema: z.strictObject({ ...componentId, filePath: z.string().min(1).max(512).optional(), includeDependencies: z.boolean().default(false) }),
  },
  search_design_knowledge: {
    description: "Search design knowledge and cite article sections or book chapters and page numbers.",
    schema: z.strictObject({
      query: prose, componentType: label.optional(),
      knowledgeKinds: z.array(z.enum(["article", "book", "principle", "pattern", "interaction", "technique", "recipe", "quality-rule"])).max(8).optional(),
      sourceIds: list.optional(), evidenceLevels: z.array(z.enum(["ORIGINAL_PRACTICE", "PRINCIPLE_DERIVED", "AI_EXPLORATION"])).max(3).optional(), limit,
    }),
  },
  get_design_recipe: {
    description: "Get a design recipe, its related knowledge, evidence and review status.",
    schema: z.strictObject({ recipeId: label, componentType: label.optional(), registryComponentId: label.optional() }),
  },
  search_interaction_recipes: {
    description: "Find interaction recipes by goal or component type, with implementation and browser evidence.",
    schema: z.strictObject({ query: prose.optional(), componentType: label.optional(), limit }),
  },
  get_interaction_recipe: {
    description: "Get the state machine, motion, input paths and evidence for an interaction recipe.",
    schema: z.strictObject({ recipeId: label }),
  },
  check_component_compatibility: {
    description: "Assess a Registry component against the authorized scan or a caller-declared manifest.",
    schema: z.union([
      z.strictObject({ ...componentId, projectId: label }),
      z.strictObject({ ...componentId, projectManifest: manifest }),
    ]),
  },
  analyze_design_options: {
    description: "Combine project scan observations, components and design guidance into supported options.",
    schema: z.strictObject({
      projectId: label, componentName: label, componentType: label, componentSource: label.optional(),
      componentUsage: prose.optional(), componentPurpose: z.enum(["navigation", "information", "controls", "unknown"]).optional(),
      currentDesign: prose.optional(), userGoal: prose, projectConstraints: list.optional(), limit,
    }),
  },
} as const;

export type ToolName = keyof typeof toolContracts;
export type ToolInputs = { [Name in ToolName]: z.output<(typeof toolContracts)[Name]["schema"]> };
export type ToolHandlers = { [Name in ToolName]?: (input: ToolInputs[Name], signal: AbortSignal) => unknown };
export const toolNames = Object.keys(toolContracts) as ToolName[];

export const errorCode = z.enum(["UNKNOWN_TOOL", "INVALID_ARGUMENTS", "NOT_IMPLEMENTED", "NOT_FOUND", "FORBIDDEN", "TIMEOUT", "CANCELLED", "UNAVAILABLE", "INTERNAL"]);
export class ToolError extends Error {
  constructor(readonlyCode: z.infer<typeof errorCode>, message: string) {
    super(message);
    this.code = readonlyCode;
  }

  readonly code: z.infer<typeof errorCode>;
}
