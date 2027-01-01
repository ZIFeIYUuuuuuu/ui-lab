import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { spawnSync } from "node:child_process";
import type { HistoryRow, Project, Review } from "../shared/contracts";
import { git, lab, mkdir, processEnvironment, sha, writeJson } from "./paths";
import {
  documentParents,
  policyDirs,
  policyFiles,
  assertClean,
  bytesAt,
  checkedFile,
  fileHash,
} from "./trees";

const revision = z.string().regex(/^[a-f0-9]{40,64}$/);
const digest = z.string().regex(/^(absent|[a-f0-9]{64})$/);
const stamp = z.object({
  path: z.string().min(1).max(480),
  before: digest,
  after: digest,
  mode: z.number().int().min(0).max(511),
});
const recordSchema = z.object({
  id: z.string().uuid(),
  project: z.string(),
  head: revision.optional(),
  route: z.string().optional(),
  version: z.string().uuid().optional(),
  revision,
  name: z.string(),
  files: z.array(stamp).min(1).max(16),
  status: z.enum(["applying", "applied", "undoing", "undone", "restored"]),
  at: z.string(),
  undoAt: z.string().optional(),
  createdDirs: z
    .array(z.string().refine((d) => policyDirs.includes(d)))
    .optional(),
  review: z.string().uuid(),
});
type RecordData = z.infer<typeof recordSchema>;
type Side = "before" | "after";
export type FrozenFile = {
  path: string;
  before: Buffer | null;
  after: Buffer;
  mode: number;
};
export type FrozenPlan = {
  review: Review;
  files: FrozenFile[];
  revision: string;
  project: Project;
  folder: string;
  name: string;
  digest: string;
  version?: string;
};

function unified(name: string, before: string | null, after: string) {
  const cmd = spawnSync(
    "/usr/bin/git",
    [
      "-c",
      "core.quotePath=false",
      "diff",
      "--no-index",
      "--no-color",
      "--no-ext-diff",
      "--no-textconv",
      "--unified=3",
      "--",
      before ?? "/dev/null",
      after,
    ],
    { encoding: "utf8", env: processEnvironment(), maxBuffer: 4 * 1024 * 1024 },
  );
  if (cmd.status !== 1 || !cmd.stdout.includes("\n@@"))
    throw Error("无法生成可审查的文本差异");
  const lines = cmd.stdout.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.startsWith("@@")) break;
    if (line.startsWith("diff --git "))
      lines[i] = "diff --git a/" + name + " b/" + name;
    if (line.startsWith("--- "))
      lines[i] = "--- " + (before ? "a/" + name : "/dev/null");
    if (line.startsWith("+++ ")) lines[i] = "+++ b/" + name;
  }
  return lines.join("\n");
}
export function freeze(
  project: Project,
  base: string,
  dir: string,
  id: string,
  name: string,
  paths: string[],
  location: string,
): FrozenPlan {
  assertClean(project, base);
  const reviewId = randomUUID();
  const folder = mkdir(path.join(location, "reviews", reviewId));
  const files = paths.map((relative) => {
    const before = bytesAt(project.dir, relative),
      after = bytesAt(dir, relative);
    if (!after || before?.equals(after) || after.length > 1024 * 1024)
      throw Error("未发现可审查的源码差异");
    const mode = before
      ? fs.statSync(checkedFile(project.dir, relative)).mode & 0o777
      : 0o644;
    return { path: relative, before, after, mode };
  });
  const changes = files.map((file, index) => {
    const a = path.join(folder, index + ".before"),
      b = path.join(folder, index + ".after");
    if (file.before)
      fs.writeFileSync(a, file.before, { mode: 0o600, flag: "wx" });
    fs.writeFileSync(b, file.after, { mode: 0o600, flag: "wx" });
    const diff = unified(file.path, file.before ? a : null, b);
    return {
      path: file.path,
      before: fileHash(file.before),
      after: fileHash(file.after),
      diff,
    };
  });
  const review: Review = {
    id: reviewId,
    candidate: id,
    files: changes,
    stage: "prepared",
    checks: [],
  };
  const diff = changes.map((item) => item.diff).join("");
  fs.writeFileSync(path.join(folder, "source.diff"), diff, {
    mode: 0o600,
    flag: "wx",
  });
  const digest = sha(diff);
  writeJson(path.join(folder, "plan.json"), {
    id: reviewId,
    candidate: id,
    revision: base,
    project: project.id,
    digest,
    changes: changes.map(({ path, before, after }) => ({
      path,
      before,
      after,
    })),
  });
  return { review, files, revision: base, project, name, folder, digest };
}
export function unchanged(plan: FrozenPlan, candidateDir: string) {
  assertClean(plan.project, plan.revision);
  if (
    sha(fs.readFileSync(path.join(plan.folder, "source.diff"))) !== plan.digest
  )
    throw Error("审查文件内容已改变");
  for (const [index, file] of plan.files.entries()) {
    const stamp = plan.review.files[index]!;
    if (
      fileHash(bytesAt(plan.project.dir, file.path)) !== stamp.before ||
      fileHash(bytesAt(candidateDir, file.path)) !== stamp.after ||
      fileHash(file.before) !== stamp.before ||
      fileHash(file.after) !== stamp.after
    )
      throw Error("审查后的内容已改变，请重新审阅");
  }
}

function safeReplace(
  file: string,
  expected: string,
  content: Buffer | null,
  mode: number,
  id: string,
) {
  const temporary = file + "." + id + ".ui-lab-tmp";
  const current = () =>
    fs.existsSync(file) ? sha(fs.readFileSync(file)) : "absent";
  if (current() !== expected) throw Error("检测到并发编辑，停止替换");
  if (content === null) {
    fs.unlinkSync(file);
    return;
  }
  const fd = fs.openSync(temporary, "wx", mode);
  try {
    try {
      fs.writeFileSync(fd, content);
      fs.fchmodSync(fd, mode);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    if (current() !== expected) throw Error("写入期间文件已被修改");
    if (expected === "absent") fs.linkSync(temporary, file);
    else fs.renameSync(temporary, file);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}
export class Ledger {
  private root: string;
  constructor(private project: Project) {
    this.root = mkdir(
      path.join(lab, "workbench/.local/desktop-transactions", project.id),
    );
  }
  private dir(id: string) {
    if (!z.string().uuid().safeParse(id).success) throw Error("无效的写回记录");
    return path.join(this.root, id);
  }
  private save(record: RecordData) {
    writeJson(path.join(this.dir(record.id), "transaction.json"), record);
  }
  private records() {
    return fs
      .readdirSync(this.root)
      .filter((id) => z.string().uuid().safeParse(id).success)
      .flatMap((id) => {
        const file = path.join(this.dir(id), "transaction.json");
        if (!fs.existsSync(file)) return [];
        const record = recordSchema.parse(
          JSON.parse(fs.readFileSync(file, "utf8")),
        );
        if (record.id !== id || record.project !== this.project.id)
          throw Error("写回记录不属于当前项目");
        return [record];
      })
      .sort((a, b) => b.at.localeCompare(a.at));
  }
  private exclusive<T>(change: () => T) {
    const lock = path.join(this.root, "owner");
    if (fs.existsSync(lock)) {
      const pid = Number(fs.readFileSync(lock, "utf8"));
      let alive = true;
      if (Number.isSafeInteger(pid) && pid > 0) {
        try {
          process.kill(pid, 0);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === "ESRCH") alive = false;
        }
      }
      if (alive) throw Error("另一个工作台正在写入此项目");
      fs.unlinkSync(lock);
    }
    fs.writeFileSync(lock, String(process.pid), { flag: "wx", mode: 0o600 });
    try {
      return change();
    } finally {
      fs.rmSync(lock, { force: true });
    }
  }
  private snapshot(record: RecordData, index: number, side: Side) {
    const expected = record.files[index]![side];
    if (expected === "absent") return null;
    const bytes = fs.readFileSync(
      path.join(this.dir(record.id), index + "." + side),
    );
    if (sha(bytes) !== expected) throw Error("恢复快照摘要不一致，已停止");
    return bytes;
  }
  private hashes(record: RecordData) {
    return record.files.map((file) =>
      fileHash(bytesAt(this.project.dir, file.path)),
    );
  }
  private check(record: RecordData, expected?: Side) {
    if (
      !this.project.repository ||
      git(this.project.repository, "rev-parse", "HEAD") !==
        (record.head ?? record.revision)
    )
      throw Error("项目提交已变化，停止写入或回滚");
    const now = this.hashes(record);
    record.files.forEach((file, index) => {
      if (
        expected
          ? now[index] !== file[expected]
          : now[index] !== file.before && now[index] !== file.after
      )
        throw Error("外部修改冲突，未覆盖 " + file.path);
    });
  }
  private restore(record: RecordData, side: Side) {
    const other = side === "before" ? "after" : "before";
    const snapshots = record.files.map((_, i) =>
      this.snapshot(record, i, side),
    );
    const order = record.files
      .map((_, i) => i)
      .sort(
        (a, b) =>
          Number(record.files[a]![side] === "absent") -
          Number(record.files[b]![side] === "absent"),
      );
    for (const index of order) {
      const row = record.files[index]!;
      if (fileHash(bytesAt(this.project.dir, row.path)) === row[side]) continue;
      documentParents(this.project.dir, row.path, !!snapshots[index]);
      safeReplace(
        checkedFile(this.project.dir, row.path),
        row[other],
        snapshots[index] ?? null,
        row.mode,
        record.id,
      );
    }
    if (
      side === "before" &&
      record.files.some((f) => f.path === policyFiles[2])
    ) {
      documentParents(this.project.dir, policyFiles[2]!);
      for (const relative of [...(record.createdDirs ?? [])].reverse()) {
        const dir = path.join(this.project.dir, relative);
        if (fs.existsSync(dir) && !fs.readdirSync(dir).length)
          fs.rmdirSync(dir);
      }
    }
    this.check(record, side);
  }
  private transition(record: RecordData, side: Side) {
    const apply = side === "after";
    const origin = apply ? "before" : "after";
    this.check(record, origin);
    record.status = apply ? "applying" : "undoing";
    this.save(record);
    try {
      this.restore(record, side);
      record.status = apply ? "applied" : "undone";
      if (!apply) record.undoAt = new Date().toISOString();
      writeJson(
        path.join(
          this.dir(record.id),
          apply ? "written.json" : "restored.json",
        ),
        {
          time: new Date().toISOString(),
          files: record.files.map((row, i) => ({
            ...row,
            actual: this.hashes(record)[i],
          })),
        },
      );
      this.save(record);
    } catch (error) {
      this.restore(record, origin);
      record.status = apply ? "restored" : "applied";
      this.save(record);
      throw error;
    }
  }
  recover() {
    return this.exclusive(() => {
      for (const record of this.records().filter((item) =>
        ["applying", "undoing"].includes(item.status),
      )) {
        this.check(record);
        const undo = record.status === "undoing";
        this.restore(record, undo ? "after" : "before");
        record.status = undo ? "applied" : "restored";
        this.save(record);
      }
    });
  }
  private projectHead() {
    return this.project.repository
      ? git(this.project.repository, "rev-parse", "HEAD")
      : "";
  }
  history(): HistoryRow[] {
    const rows = this.records(),
      latest = rows.find(
        (row) =>
          row.status === "applied" &&
          (row.head ?? row.revision) === this.projectHead(),
      );
    const current: HistoryRow[] = [];
    for (const row of rows) {
      if (!["applied", "undone"].includes(row.status)) continue;
      const entry = {
        id: row.id,
        version: row.version,
        files: row.files.length,
        name: row.name,
      };
      if (row.undoAt)
        current.push({
          ...entry,
          type: "undo",
          at: row.undoAt,
          canUndo: false,
        });
      current.push({
        ...entry,
        type: "commit",
        at: row.at,
        canUndo: latest?.id === row.id,
      });
    }
    return current.sort((a, b) => b.at.localeCompare(a.at));
  }
  commit(plan: FrozenPlan, dir: string) {
    return this.exclusive(() => {
      if (
        plan.project.id !== this.project.id ||
        plan.review.stage !== "verified"
      )
        throw Error("请通过双动效验收后再写回");
      unchanged(plan, dir);
      const id = randomUUID(),
        folder = mkdir(this.dir(id));
      const files = plan.files.map((file, index) => {
        if (file.before)
          fs.writeFileSync(path.join(folder, index + ".before"), file.before, {
            flag: "wx",
            mode: 0o600,
          });
        fs.writeFileSync(path.join(folder, index + ".after"), file.after, {
          flag: "wx",
          mode: 0o600,
        });
        return {
          path: file.path,
          before: fileHash(file.before),
          after: fileHash(file.after),
          mode: file.mode,
        };
      });
      fs.copyFileSync(
        path.join(plan.folder, "source.diff"),
        path.join(folder, "source.diff"),
      );
      const record: RecordData = {
        id,
        createdDirs: files.some((f) => f.path === policyFiles[2])
          ? policyDirs.filter(
              (dir) => !fs.existsSync(path.join(this.project.dir, dir)),
            )
          : [],
        files,
        revision: plan.revision,
        head: git(this.project.repository!, "rev-parse", "HEAD"),
        route: plan.project.route,
        version: plan.version,
        project: this.project.id,
        name: plan.name,
        status: "applying",
        at: new Date().toISOString(),
        review: plan.review.id,
      };
      this.transition(record, "after");
      return id;
    });
  }
  undo() {
    return this.exclusive(() => {
      const record = this.records().find(
        (row) =>
          row.status === "applied" &&
          (row.head ?? row.revision) === this.projectHead(),
      );
      if (!record) throw Error("没有可撤销的写回");
      if (
        git(this.project.repository!, "diff", "--cached", "--name-only", "-z")
      )
        throw Error("暂存区发生变化，请先审查");
      this.transition(record, "before");
      return record.id;
    });
  }
}
