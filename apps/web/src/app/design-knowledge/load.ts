import { existsSync } from "node:fs";
import { join } from "node:path";
import type * as DesignKnowledge from "@ui-lab/design-knowledge";

export function loadKnowledgeAtRuntime() {
  const nested = join(process.cwd(), "apps/web/package.json");
  const manifest = existsSync(nested) ? nested : join(process.cwd(), "package.json");
  // Keep snapshot resolution relative to the actual workspace package.
  const { loadDesignKnowledge } = process.getBuiltinModule("module")!.createRequire(manifest)("@ui-lab/design-knowledge") as typeof DesignKnowledge;
  return loadDesignKnowledge();
}
