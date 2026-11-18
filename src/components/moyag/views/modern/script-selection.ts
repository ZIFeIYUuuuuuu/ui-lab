import type { AssemblyRevision, AutoCutRun, ScriptCompilation } from "@/lib/script-driven-editing/client";

export function selectWorkspaceScript(
  scripts: readonly ScriptCompilation[],
  currentRun: AutoCutRun | null,
): ScriptCompilation | undefined {
  // A resumable Run owns an immutable StorySpec, including after a failed
  // preflight. Keeping the latest draft here can make the page show an
  // unconfirmed script and silently prepare a different request on retry.
  // New script work can still replace this state explicitly through compile;
  // reload/recovery must first restore the Run's own authority.
  if (currentRun?.storySpecId) {
    const bound = scripts.find((item) => item.storySpec?.id === currentRun.storySpecId);
    if (bound) return bound;
  }
  return scripts[0];
}

export function workspaceScriptCards(scripts: readonly ScriptCompilation[]): readonly ScriptCompilation[] {
  const namedTexts = new Set(
    scripts
      .filter((script) => Boolean(script.script.name?.trim()))
      .map((script) => script.script.rawText),
  );
  const legacyTexts = new Set<string>();
  return scripts.filter((script) => {
    if (script.script.name?.trim()) return true;
    if (namedTexts.has(script.script.rawText)) return false;
    if (legacyTexts.has(script.script.rawText)) return false;
    legacyTexts.add(script.script.rawText);
    return true;
  });
}

export function workspaceScriptTitle(script: ScriptCompilation): string {
  const name = script.script.name?.trim();
  if (name) return name;
  const firstLine = script.script.rawText.split(/\r?\n/u).map((line) => line.trim()).find(Boolean);
  return firstLine ? firstLine.slice(0, 48) : `未命名脚本 · revision ${script.script.revision}`;
}

export function selectWorkspaceAssembly(
  revisions: readonly AssemblyRevision[],
  currentRun: AutoCutRun | null,
  storySpecId: string | null | undefined,
): AssemblyRevision | undefined {
  if (currentRun?.assemblyRevisionId) {
    // A Run-bound revision is authoritative. Falling through to another
    // revision for the same StorySpec makes historical candidates look as if
    // they were produced by the current Run when the exact read is delayed or
    // fails.
    return revisions.find((revision) => revision.id === currentRun.assemblyRevisionId);
  }
  // Any current Run owns the visible result, including terminal/blocked Runs.
  // An absent Assembly means this Run did not produce one. Borrowing a prior
  // revision for the same StorySpec makes stale candidates look current.
  if (currentRun) return undefined;
  if (!storySpecId) return undefined;
  const matching = revisions.filter((revision) => revision.storySpecId === storySpecId && revision.candidates.length > 0);
  return matching.find((revision) => ["projected", "planned"].includes(revision.status)) || matching[0];
}
