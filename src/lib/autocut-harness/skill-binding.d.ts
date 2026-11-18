import { type Skill } from "@/config/skill-registry";
import { type SelectedEditingSkill, type SkillLoadEvidence, type SkillLoadRoute, type SkillRouteAudit, type SkillBinding } from "./contracts";
export declare const TABLE_TENNIS_SKILL_ID: "table-tennis-rally";
export declare const TABLE_TENNIS_SKILL_RESOURCE: ".dsh/skills/table-tennis-rally/SKILL.md";
export declare const SKILL_RUNTIME_MANIFEST_FINGERPRINT: any;
type BindingSource = SkillBinding["source"];
/** Hash the exact UTF-8 prompt/resource bytes used by a Skill invocation. */
export declare function sha256Text(value: string): string;
/**
 * Build an immutable binding from the trusted registry. A runtime resource is
 * accepted only when the current manifest contains its hash; this prevents a
 * registry entry from silently pointing at an untracked filesystem Skill.
 */
export declare function bindingForRegistrySkill(skill: Skill, source?: BindingSource): SkillBinding;
/** Build a binding for a server-owned custom UserSkill row. */
export declare function bindingForCustomSkill(skill: Pick<SelectedEditingSkill, "id" | "name" | "prompt">): SkillBinding;
export declare function bindingForAutoSkill(prompt?: string): SkillBinding;
/** Resolve and bind a trusted built-in by id, or return null for custom IDs. */
export declare function bindingForSkillId(skillId: string): SkillBinding | null;
export declare function manifestResourceHash(resource: string): string | null;
/**
 * CI/local preflight for registry ↔ imported Skill parity. It deliberately
 * checks every registry resource, not just table-tennis, so a future entry
 * cannot bypass the same audit contract.
 */
export declare function assertSkillRegistryManifestParity(): void;
export declare function isCompleteSkillBinding(value: unknown): value is SkillBinding;
export declare function sameSkillBinding(left: SkillBinding | null | undefined, right: SkillBinding | null | undefined): boolean;
/**
 * Normalize the text carried by the official filesystem Skill plugin. The
 * plugin injects only the Markdown body (without YAML front-matter), while
 * local files retain front-matter and a final newline. Keeping this function
 * deterministic lets the runtime compare both representations safely.
 */
export declare function normalizeSkillResourceText(value: string): string;
/** Read a trusted manifest-listed Skill resource without accepting path escape. */
export declare function readSkillResourceText(resource: string): string | null;
/** The stable fingerprint used by a persisted `skill_route` record. */
export declare function skillFingerprintForBinding(binding: Pick<SkillBinding, "id" | "promptSha256" | "runtimeResourceSha256" | "skillFingerprint">): string;
export type SkillLoadEvidenceInput = Readonly<{
    binding: SkillBinding;
    route: SkillLoadRoute;
    /** Exact text extracted from the official tool/user event. */
    rawContent: string;
    eventId: string;
    eventSeq: number | null;
    eventDigest: string;
    sessionId: string;
    executionId?: string | null;
}>;
/**
 * Build evidence only when the loaded body matches the trusted local Skill
 * resource. A null return is intentional fail-closed behavior: callers must
 * not mark a Skill as loaded or execute writes after a content mismatch.
 */
export declare function createSkillLoadEvidence(input: SkillLoadEvidenceInput): SkillLoadEvidence | null;
export declare function isCompleteSkillLoadEvidence(value: unknown): value is SkillLoadEvidence;
/** Validate the durable route projection before it is exposed to Policy. */
export declare function isCompleteSkillRouteAudit(value: unknown): value is SkillRouteAudit;
export declare function skillLoadEvidenceDigest(evidence: SkillLoadEvidence): string;
export declare function sameSkillLoadEvidence(left: SkillLoadEvidence | null | undefined, right: SkillLoadEvidence | null | undefined): boolean;
/** Stable digest of the exact server-admitted media/script scope. */
export declare function materialSnapshotDigest(input: Readonly<{
    sourceMediaIds: readonly string[];
    storySpecId?: string | null;
}>): string;
/** Build the persisted route projection shared by Execution and Operation logs. */
export declare function skillRouteAuditForBinding(input: Readonly<{
    binding: SkillBinding;
    sourceMediaIds: readonly string[];
    storySpecId?: string | null;
    sessionId: string;
    executionId: string;
    evidence?: SkillLoadEvidence | null;
}>): SkillRouteAudit;
export {};
