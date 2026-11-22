import { randomUUID } from "node:crypto";
import type { ProjectInspection, ProjectSummary, ScanError } from "@ui-lab/contracts";
import { inspectWithCodex } from "../codex/session-manager.ts";
import { grantRoot, ScanFailure, type AuthorizedRoot } from "../scanner/files.ts";
import { detectProject, readProjectPackage } from "../scanner/project-detector.ts";
import { scanProject } from "../scanner/scanner.ts";

type ProjectRecord = ProjectInspection & { root: AuthorizedRoot; revision: number };

function scanError(error: unknown): ScanError {
  return error instanceof ScanFailure ? error.detail : { code: "scan-failed", message: "The directory could not be scanned." };
}

export function createProjects() {
  const grants = new WeakMap<AbortSignal, ProjectRecord>();

  function list(signal: AbortSignal): ProjectInspection[] {
    const record = grants.get(signal);
    return record && !signal.aborted ? [{ project: record.project, report: record.report }] : [];
  }

  function activity(signal: AbortSignal) {
    const record = grants.get(signal);
    return { projectRevision: record?.revision ?? 0, scanning: record?.project.status === "scanning" };
  }

  async function authorize(directory: string, signal: AbortSignal): Promise<ProjectInspection> {
    signal.throwIfAborted();
    if (grants.has(signal)) {
      throw new ScanFailure({ code: "access-denied", message: "Revoke this session before authorizing a different directory." });
    }
    const root = await grantRoot(directory, signal);
    const pkg = await readProjectPackage(root, signal);
    const manifest = detectProject(root, pkg, new Map(), []);
    signal.throwIfAborted();
    if (grants.has(signal)) {
      throw new ScanFailure({ code: "access-denied", message: "A directory is already authorized for this session." });
    }

    const project: ProjectSummary = {
      id: randomUUID(), name: manifest.name, rootLabel: root.label,
      frameworks: manifest.frameworks, stack: [...manifest.languages, ...manifest.styling, ...manifest.buildTools],
      authorizedAt: new Date().toISOString(), status: "ready",
    };
    grants.set(signal, { root, project, revision: 1 });
    signal.addEventListener("abort", () => grants.delete(signal), { once: true });
    return { project };
  }

  function startScan(projectId: string, session: AbortSignal): ProjectInspection | undefined {
    const record = grants.get(session);
    if (!record || session.aborted || record.project.id !== projectId) return undefined;
    if (record.project.status === "scanning") return { project: record.project, report: record.report };
    record.project = { ...record.project, status: "scanning", error: undefined };
    record.report = undefined;
    record.revision++;

    void (async () => {
      try {
        const local = await scanProject(record.root, projectId, AbortSignal.any([session, AbortSignal.timeout(30_000)]));
        session.throwIfAborted();
        record.report = local;
        record.revision++;
        const { manifest } = local;
        record.project = {
          ...record.project, name: manifest.name, frameworks: manifest.frameworks,
          stack: [...manifest.languages, ...manifest.styling, ...manifest.buildTools], scannedAt: local.scannedAt,
        };

        try {
          const evidence = await inspectWithCodex({
            frameworks: manifest.frameworks,
            fileCount: local.filesAnalyzed,
            routeCount: local.routes.length,
            componentCount: local.components.filter(({ kind }) => kind === "custom" || kind === "page").length,
            tokenCount: local.tokens.length,
          }, { signal: session });
          session.throwIfAborted();
          if (!evidence.summary) throw new Error();
          record.report = { ...local, codex: { ...evidence, summary: evidence.summary, status: "completed" } };
        } catch {
          session.throwIfAborted();
          record.report = { ...local, codex: {
            status: "failed", error: { code: "codex-failed", message: "Codex could not complete its read-only analysis. Check the local Codex installation and sign-in." },
          } };
        }
        record.project = { ...record.project, status: "completed" };
        record.revision++;
      } catch (error) {
        if (!session.aborted) {
          record.project = { ...record.project, status: "failed", error: scanError(error) };
          record.revision++;
        }
      }
    })();
    return { project: record.project };
  }

  function designSelection(projectId: string, session: AbortSignal) {
    const record = grants.get(session);
    if (!record?.report || session.aborted || record.project.id !== projectId) return undefined;
    return { root: record.root, report: record.report };
  }

  return { list, activity, authorize, startScan, designSelection };
}
