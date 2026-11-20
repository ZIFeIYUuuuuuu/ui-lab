import { mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runCli } from "../../apps/local-agent/src/commands";
import { collectDiagnostics, isSupportedNode } from "../../apps/local-agent/src/diagnostics";

afterEach(() => vi.unstubAllEnvs());

describe("Local Agent", () => {
  it.each([
    ["22.20.0", false],
    ["24.8.9", false],
    ["24.9.0", true],
    ["26.0.0", true],
  ])("reports Node.js %s support", (version, supported) => {
    expect(isSupportedNode(version)).toBe(supported);
  });

  it("prints usage for help and rejects unsupported arguments", () => {
    const io = { log: vi.fn(), error: vi.fn() };
    expect(runCli(["--help"], io)).toBe(0);
    expect(io.log).toHaveBeenCalledWith(expect.stringContaining("pnpm agent doctor"));

    expect(runCli(["doctor", "extra"], io)).toBe(2);
    expect(io.error).toHaveBeenCalledWith(expect.stringContaining("Unknown command or arguments"));
  });

  it("reports missing Codex while staying disconnected", () => {
    vi.stubEnv("PATH", "");
    const io = { log: vi.fn(), error: vi.fn() };
    expect(runCli(["doctor"], io)).toBe(0);
    expect(io.log).toHaveBeenCalledWith(expect.stringContaining("Codex on PATH: not found"));
    expect(io.log).toHaveBeenCalledWith(expect.stringContaining("Session: disconnected"));
  });

  it("detects a Codex executable without launching it", async () => {
    const directory = await mkdtemp(join(tmpdir(), "ui-lab-agent-test-"));
    try {
      const windows = process.platform === "win32";
      const name = windows ? "codex.cmd" : "codex";
      vi.stubEnv("PATH", directory);
      if (windows) vi.stubEnv("PATHEXT", ".CMD");

      const marker = join(directory, "executed");
      const script = windows ? `echo ran > "${marker}"\r\n` : `#!/bin/sh\nprintf ran > "${marker}"\n`;
      await writeFile(join(directory, name), script, { mode: 0o755 });
      expect(collectDiagnostics().codexOnPath).toBe(true);
      await expect(stat(marker)).rejects.toMatchObject({ code: "ENOENT" });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
