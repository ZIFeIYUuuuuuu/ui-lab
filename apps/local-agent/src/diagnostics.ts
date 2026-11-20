import { accessSync, constants, statSync } from "node:fs";
import { delimiter, join } from "node:path";
import type { AgentSession } from "@ui-lab/contracts";

export function isSupportedNode(version: string): boolean {
  const [major, minor] = version.split(".").map(Number);
  return major > 24 || (major === 24 && minor >= 9);
}

function isCodexOnPath(): boolean {
  const windows = process.platform === "win32";
  const extensions = windows ? (process.env.PATHEXT || ".EXE;.CMD;.BAT").split(";") : [""];
  const directories = (process.env.PATH ?? "").split(delimiter).filter(Boolean);

  return directories.some((directory) =>
    extensions.some((extension) => {
      const candidate = join(directory, `codex${extension}`);
      try {
        if (!statSync(candidate).isFile()) return false;
        accessSync(candidate, windows ? constants.F_OK : constants.X_OK);
        return true;
      } catch {
        return false;
      }
    }),
  );
}

export function collectDiagnostics() {
  const session: AgentSession = { status: "disconnected" };

  return {
    node: process.versions.node,
    nodeSupported: isSupportedNode(process.versions.node),
    platform: `${process.platform} (${process.arch})`,
    codexOnPath: isCodexOnPath(),
    session,
  };
}
