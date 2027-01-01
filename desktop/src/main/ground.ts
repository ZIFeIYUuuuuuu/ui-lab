import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { git, lab, safeRelative, sha } from "./paths";
import type { Project } from "../shared/contracts";
const stamp = z.object({
  project: z.string(),
  status: z.string(),
  revision: z.string(),
  head: z.string().optional(),
  route: z.string().optional(),
  version: z.string().uuid().optional(),
  id: z.string().uuid(),
  at: z.string(),
  files: z.array(
    z.object({
      path: z.string(),
      before: z.string(),
      after: z.string().regex(/^[0-9a-f]{64}$/),
    }),
  ),
});
export function ground(p: Project) {
  const repo = p.repository;
  if (!repo) throw Error("此目录没有 Git 基线，仍可使用快速预览");
  const head = git(repo, "rev-parse", "HEAD");
  if (git(repo, "diff", "--cached", "--name-only", "-z"))
    throw Error("暂存区有改动，已保留现场");
  const prefix = path.relative(repo, p.dir);
  const changes = [
    ...git(repo, "diff", "--name-only", "--no-ext-diff", "-z", "HEAD").split(
      "\0",
    ),
    ...git(repo, "ls-files", "--others", "--exclude-standard", "-z").split(
      "\0",
    ),
  ].filter(Boolean);
  const root = path.join(lab, "workbench/.local/desktop-transactions", p.id);
  const records = (fs.existsSync(root) ? fs.readdirSync(root) : [])
    .flatMap((id) => {
      const file = path.join(root, id, "transaction.json");
      if (!z.string().uuid().safeParse(id).success || !fs.existsSync(file))
        return [];
      const row = stamp.parse(JSON.parse(fs.readFileSync(file, "utf8")));
      return row.project === p.id &&
        row.id === id &&
        row.status === "applied" &&
        (row.head ?? row.revision) === head
        ? [row]
        : [];
    })
    .sort((a, b) => a.at.localeCompare(b.at));
  const hashes: Record<string, string> = {},
    versions = new Map<string, string>();
  let base = head;
  for (const row of records) {
    if (row.revision !== base)
      throw Error("写回链与项目基线不一致，请先复核历史");
    for (const f of row.files) {
      if (
        !safeRelative(f.path) ||
        !(
          /\.(?:[cm]?[jt]sx?|css)$/.test(f.path) ||
          [
            "Design.md",
            "Rules.md",
            ".agents/skills/ui-lab-design/SKILL.md",
          ].includes(f.path)
        )
      )
        throw Error("写回清单包含异常路径");
      if (hashes[f.path] && hashes[f.path] !== f.before)
        throw Error("连续写回摘要不一致");
      hashes[f.path] = f.after;
    }
    if (row.route && row.version) versions.set(row.route, row.version);
    base = sha(head + "/" + row.id + "/" + JSON.stringify(hashes));
  }
  for (const name of changes) {
    const rel = path.relative(prefix || ".", name);
    if (!Object.hasOwn(hashes, rel))
      throw Error("主工作树存在本次写回之外的改动，请先核对 · " + rel);
  }
  for (const [name, hash] of Object.entries(hashes)) {
    const full = path.join(p.dir, name),
      stat = fs.lstatSync(full, { throwIfNoEntry: false });
    if (
      !stat ||
      !stat.isFile() ||
      stat.nlink !== 1 ||
      fs.realpathSync(full) !== full ||
      sha(fs.readFileSync(full)) !== hash
    )
      throw Error("写回后文件已被更改，已保留双方版本 · " + name);
  }
  if (changes.length && git(repo, "diff", "--summary", "HEAD").trim())
    throw Error("文件模式或路径发生变更，请先复核");
  return {
    base,
    head,
    hashes,
    version: versions.get(p.route),
    depth: records.length,
    transaction: records.at(-1)?.id,
  };
}

// Rebuild the verified ancestry of a snapshot after undo without altering Git.
// Receipts are walked by their parent digest, not by whichever task ran last.
export function priorOverlay(project: Project, from: string, to: string) {
  if (!project.repository || to.length !== 64 || from === to) return;
  const head = git(project.repository, "rev-parse", "HEAD");
  const root = path.join(
    lab,
    "workbench/.local/desktop-transactions",
    project.id,
  );
  const records = fs
    .readdirSync(root)
    .filter((id) => z.string().uuid().safeParse(id).success)
    .flatMap((id) => {
      const f = path.join(root, id, "transaction.json");
      if (!fs.existsSync(f)) return [];
      const row = stamp.parse(JSON.parse(fs.readFileSync(f, "utf8")));
      return row.project === project.id &&
        row.id === id &&
        ["undone", "applied"].includes(row.status) &&
        (row.head ?? row.revision) === head
        ? [row]
        : [];
    })
    .sort((a, b) => a.at.localeCompare(b.at));
  type Item = {
    hashes: Record<string, string>;
    files: Record<string, { file: string; hash: string }>;
    descends: boolean;
    parents: string[];
  };
  const map = new Map<string, Item>([
    [head, { hashes: {}, files: {}, descends: head === from, parents: [] }],
  ]);
  for (const tx of records) {
    const prev = map.get(tx.revision);
    if (!prev) continue;
    const data: Item = structuredClone(prev);
    for (const [index, row] of tx.files.entries()) {
      if (!safeRelative(row.path) || row.path === "__proto__")
        throw Error("历史清单异常");
      data.hashes[row.path] = row.after;
      if (data.descends)
        data.files[row.path] = {
          file: path.join(root, tx.id, index + ".after"),
          hash: row.after,
        };
    }
    if (tx.version && tx.route === project.route && data.descends)
      data.parents.push(tx.version);
    const base = sha(head + "/" + tx.id + "/" + JSON.stringify(data.hashes));
    if (base === from) data.descends = true;
    if (base === to && data.descends) return data;
    map.set(base, data);
  }
}
