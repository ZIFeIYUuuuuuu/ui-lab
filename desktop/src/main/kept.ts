import { priorOverlay } from "./ground";
import { alignFile } from "./align";
import { bytesAt } from "./trees";
import { nativeImage } from "electron";
import type { Candidate } from "./source";
import { recipeSchema, type Version } from "../shared/designs";

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Project, State, Card } from "../shared/contracts";
import type { SourceEngine } from "./source";
import type { Patch } from "./patch";
import { checkPublic } from "./structure";
import { checkedFile, assertClean } from "./trees";
import { mkdir, storage, writeJson, sha } from "./paths";

import { archiveDecision } from "./decisions";
const digest = z.string().regex(/^[0-9a-f]{64}$/);
const savedSchema = z.object({
  id: z.string().uuid(),
  parent: z.string().uuid().nullable().optional(),
  created: z.string(),
  name: z.string(),
  summary: z.string(),
  track: z.enum(["source", "quick"]),
  selector: z.string().min(1).max(320),
  refs: z.array(z.string()).max(3),
  properties: z.array(z.string()),
  protected: z.array(z.string()).max(12),
  project: z.string(),
  route: z.string(),
  source: z
    .object({
      revision: z.string().regex(/^[0-9a-f]{40,64}$/),
      thread: z.string().optional(),
      walkthrough: z.string().uuid().optional(),
      recipes: z.array(recipeSchema).optional(),
      portable: z.boolean().optional(),
      rangeSelectors: z.array(z.string()).optional(),
      steps: z
        .array(
          z.object({
            selector: z.string(),
            scope: z.string().regex(/^u[0-9a-f]{10}$/),
            revision: z.string().regex(/^[0-9a-f]{20}$/),
            name: z.string(),
            methods: z.array(z.string()).optional(),
            refs: z.array(z.string()),
            digest,
          }),
        )
        .optional(),
      tune: z.boolean().optional(),
      parentLocks: z
        .record(z.string(), z.record(z.string(), z.string().nullable()))
        .optional(),
      referenceHash: digest,
      styleRevision: z.string().regex(/^[0-9a-f]{20}$/),
      fingerprint: digest,
      files: z
        .array(
          z.object({
            file: z.string(),
            sha256: digest,
            before: z.union([z.literal("absent"), digest]).optional(),
          }),
        )
        .min(1)
        .max(16),
    })
    .optional(),
});
export type SavedChoice = z.infer<typeof savedSchema>;
export type Reopened = {
  choice: SavedChoice;
  patch: Patch;
  aligned?: boolean;
  pinned?: boolean;
};
type CatalogRecord = Version & { hash: string };
const stampSchema = z.object({ id: z.string().uuid(), sha256: digest });
export class KeptVersions {
  private path(project: Project) {
    return path.join(
      storage,
      "choices",
      project.id,
      sha(project.route).slice(0, 14),
    );
  }
  private list(project: Project): CatalogRecord[] {
    const index = path.join(this.path(project), "tree.json");
    if (!fs.existsSync(index)) return [];
    const items: CatalogRecord[] = JSON.parse(fs.readFileSync(index, "utf8"));
    if (
      !Array.isArray(items) ||
      !items.every(
        (item) =>
          z.string().uuid().safeParse(item.id).success &&
          digest.safeParse(item.hash).success,
      )
    )
      throw Error("版本树索引已损坏");
    return items;
  }
  history(project: Project): Version[] {
    let base = "";
    try {
      base = assertClean(project);
    } catch {
      /* preserve unavailable versions in the tree */
    }
    return this.list(project).map(({ hash, ...v }) => ({
      ...v,
      available: !v.baseline || v.baseline === base,
    }));
  }
  annotate(project: Project, id: string, name?: string) {
    const list = this.list(project);
    const row = list.find((v) => v.id === id);
    if (!row) throw Error("版本不存在");
    if (name) row.name = checkPublic(name);
    else row.star = !row.star;
    writeJson(path.join(this.path(project), "tree.json"), list);
  }
  private read(project: Project, id?: string) {
    const folder = this.path(project);
    const index = path.join(folder, "latest.json");
    if (!id && !fs.existsSync(index)) return;
    const saved = id
      ? this.list(project).find((item) => item.id === id)
      : undefined;
    if (id && !saved) throw Error("找不到此项目路由的版本");
    const stamp = stampSchema.parse(
      saved
        ? { id: saved.id, sha256: saved.hash }
        : JSON.parse(fs.readFileSync(index, "utf8")),
    );
    const file = path.join(folder, stamp.id, "record.json");
    const body = fs.readFileSync(file, "utf8");
    if (sha(body) !== stamp.sha256) throw Error("留用清单已改变");
    const record = savedSchema.parse(JSON.parse(body));
    if (
      record.project !== project.id ||
      record.route !== project.route ||
      record.id !== stamp.id
    )
      throw Error("留用清单与项目不一致");
    record.name =
      (saved ?? this.list(project).find((row) => row.id === stamp.id))?.name ??
      record.name;
    return record;
  }
  summary(project: Project) {
    try {
      const choice = this.read(project);
      return choice
        ? { name: choice.name, track: choice.track, created: choice.created }
        : null;
    } catch {
      return null;
    }
  }
  save(project: Project, state: State, card: Card, source: SourceEngine) {
    if (!card.versionId)
      this.archive(project, state, card, source, source.active);
    const node = this.list(project).find((v) => v.id === card.versionId);
    if (!node) throw Error("版本索引不可用");
    if (card.track === "source") source.active?.lease.inspect();
    writeJson(path.join(this.path(project), "latest.json"), {
      id: node.id,
      sha256: node.hash,
    });
    state.versions = this.history(project);
  }
  archive(
    project: Project,
    state: State,
    card: Card,
    source: SourceEngine,
    selected?: Candidate,
  ) {
    if (!state.target && !selected) throw Error("请选择对应的目标");
    const round = card.track === "source" ? source.round : undefined;
    const opts = selected?.options ?? round?.opts;
    const list = this.list(project);
    const reopened = round?.reopened;
    if (
      reopened &&
      !reopened.aligned &&
      list.some((row) => row.id === reopened.choice.id)
    ) {
      card.versionId = reopened.choice.id;
      return;
    }
    const id = reopened ? randomUUID() : (opts?.nodeId ?? randomUUID());
    const record: SavedChoice = {
      id,
      parent: opts?.parentId ?? null,
      project: project.id,
      route: project.route,
      created: new Date().toISOString(),
      track: card.track,
      name: card.name,
      summary: card.summary,
      selector: opts?.selector ?? state.target!.selector,
      refs: opts?.refs ?? [card.ref],
      properties: opts?.properties ?? state.properties,
      protected: (opts?.locks ?? state.locks).map((item) => item.selector),
    };
    const folder = mkdir(path.join(this.path(project), id));
    if (card.track === "source") {
      if (!round || !selected?.patch || selected.card.id !== card.id)
        throw Error("找不到可保存的源码");
      assertClean(project, round.base);
      selected.lease.inspect();
      const patch = selected.patch;
      const files = Object.entries(patch.files).map(([file, body], index) => {
        const bytes = fs.readFileSync(checkedFile(selected.lease.dir, file));
        const expected = sha(body);
        if (sha(bytes) !== expected) throw Error("候选在留用前被外部改动");
        fs.writeFileSync(path.join(folder, index + ".source"), bytes, {
          flag: "wx",
          mode: 0o600,
        });
        const before = bytesAt(project.dir, file);
        if (before)
          fs.writeFileSync(path.join(folder, index + ".base"), before, {
            flag: "wx",
            mode: 0o600,
          });
        return {
          file,
          sha256: expected,
          before: before ? sha(before) : "absent",
        };
      });
      record.source = {
        recipes: opts?.recipes,
        portable: !!opts?.portable && !!opts.recipes?.length,
        rangeSelectors: opts?.rangeSelectors,
        steps: source.steps(selected),
        tune: round.opts.tune,
        parentLocks: round.opts.parentLocks,
        revision: round.base,
        thread: card.thread,
        walkthrough:
          round.opts.batch?.id ?? round.reopened?.choice.source?.walkthrough,
        referenceHash: round.sources.provenance.digest,
        styleRevision: patch.revision,
        fingerprint: patch.fingerprint,
        files,
      };
    }
    const file = path.join(folder, "record.json");
    writeJson(file, savedSchema.parse(record));
    const screenshot =
      selected &&
      path.join(selected.directory, "preflight", "1440-no-preference.png");
    let thumbnail: string | undefined;
    if (screenshot && fs.existsSync(screenshot)) {
      const image = nativeImage.createFromPath(screenshot);
      if (!image.isEmpty())
        thumbnail =
          "data:image/jpeg;base64," +
          image.resize({ width: 204 }).toJPEG(78).toString("base64");
    }
    const parts = new Map<string, Version["parts"][number]>();
    for (const layer of opts?.recipes ?? []) {
      const prior = parts.get(layer.selector);
      parts.set(layer.selector, {
        selector: layer.selector,
        role: layer.role ?? prior?.role,
        from: layer.from,
        name: layer.proposal.name,
        kind:
          !layer.tune || prior?.kind === "interaction"
            ? "interaction"
            : "style",
        revision: layer.revision,
      });
    }
    if (card.decision) archiveDecision(id, project, card, opts);
    const item: CatalogRecord = {
      hasDecision: !!card.decision,
      id,
      parent: record.parent ?? null,
      star: false,
      created: record.created,
      thumbnail,
      hash: sha(fs.readFileSync(file)),
      name: record.name,
      summary: record.summary,
      intent: opts?.intent ?? "",
      baseline: record.source?.revision ?? "",
      sourceKey:
        record.source && selected?.patch
          ? sha(
              project.id +
                "/" +
                project.route +
                "/" +
                record.source.revision +
                (record.source.walkthrough ?? "") +
                JSON.stringify(
                  Object.entries(selected.patch.files)
                    .map(([k, v]) => [k, sha(v)])
                    .sort(),
                ),
            )
          : undefined,
      available: true,
      files: record.source?.files.map((f) => f.file) ?? [],
      scope: opts?.plan?.kind ?? (opts?.assembly ? "mix" : "component"),
      amount: opts?.plan?.amount,
      engine: opts?.system
        ? "theme"
        : opts?.insight
          ? "study"
          : (opts?.plan?.engine ??
            (opts?.assembly
              ? "mix"
              : opts?.adjust
                ? "manual"
                : card.track === "quick"
                  ? "quick"
                  : opts?.batch
                    ? "feedback"
                    : reopened
                      ? "legacy"
                      : "codex")),
      properties: record.properties,
      protected: record.protected,
      parts: [...parts.values()],
      portable: !!record.source?.portable,
      feedback: opts?.batch?.rows.length,
    };
    writeJson(path.join(this.path(project), "tree.json"), [...list, item]);
    card.versionId = id;
    state.versions = this.history(project);
  }
  constraints(project: Project, id: string) {
    return this.read(project, id);
  }
  open(project: Project, id?: string, align = false) {
    const choice = this.read(project, id);
    if (!choice) throw Error("未找到当前路由的留用版本");
    const source = choice.source;
    if (choice.track === "quick") return { choice };
    if (!source) throw Error("本机留用记录缺少源码信息");
    const now = assertClean(project, align ? undefined : source.revision);
    if (align) {
      if (source.revision === now) throw Error("已经是当前基线");
      choice.parent = choice.id;
      choice.name = ("对齐 · " + choice.name).slice(0, 38);
      source.portable = false;
    }
    const files: Record<string, string> = {};
    const ancestor = align
      ? priorOverlay(project, now, source.revision)
      : undefined;
    if (ancestor) {
      for (const [name, base] of Object.entries(ancestor.files)) {
        checkedFile(project.dir, name);
        const bytes = fs.readFileSync(base.file, "utf8");
        if (sha(bytes) !== base.hash) throw Error("历史写回快照已变 · " + name);
        files[name] = checkPublic(bytes);
      }
      const catalog = this.list(project);
      const prior = ancestor.parents.flatMap((parent) =>
        catalog.some((v) => v.id === parent)
          ? (this.read(project, parent)?.source?.steps ?? [])
          : [],
      );
      source.steps = [...prior, ...(source.steps ?? [])];
      if (!source.parentLocks && choice.protected.length) {
        const parent = ancestor.parents.at(-1);
        if (parent && catalog.some((v) => v.id === parent)) {
          const saved = this.read(project, parent);
          if (
            saved?.source?.parentLocks &&
            JSON.stringify(saved.protected) ===
              JSON.stringify(choice.protected) &&
            JSON.stringify(saved.properties) ===
              JSON.stringify(choice.properties)
          )
            source.parentLocks = saved.source.parentLocks;
        }
      }
    }
    for (const [index, entry] of source.files.entries()) {
      checkedFile(project.dir, entry.file);
      const bytes = fs.readFileSync(
        path.join(this.path(project), choice.id, index + ".source"),
        "utf8",
      );
      if (sha(bytes) !== entry.sha256)
        throw Error("留用文件摘要已变，拒绝打开");
      if (
        ancestor &&
        entry.before !== undefined &&
        entry.before !==
          (ancestor.hashes[entry.file] ??
            (bytesAt(project.dir, entry.file)
              ? sha(bytesAt(project.dir, entry.file)!)
              : "absent"))
      )
        throw Error("历史父版摘要不一致 · " + entry.file);
      files[entry.file] =
        align && !ancestor
          ? alignFile(
              project.dir,
              path.join(this.path(project), choice.id),
              index,
              entry.file,
              checkPublic(bytes),
              entry.before,
            )
          : checkPublic(bytes);
    }
    if (
      align &&
      Object.entries(files).every(([file, value]) =>
        bytesAt(project.dir, file)?.equals(Buffer.from(value)),
      )
    )
      throw Error("当前项目已经包含此版本，请从当前页继续");
    const patch: Patch = {
      name: choice.name,
      summary: choice.summary,
      files,
      revision: source.styleRevision,
      fingerprint: source.fingerprint,
      properties: new Map(),
    };
    return { choice, patch };
  }
}
