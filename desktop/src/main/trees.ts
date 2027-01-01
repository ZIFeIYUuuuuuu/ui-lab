import { ground } from "./ground";
import fs from "node:fs";
import path from "node:path";
import type { Project } from "../shared/contracts";
import { dependencies } from "./projects";
import { git, inside, mkdir, safeRelative, sha, lab, writeJson } from "./paths";

export function assertClean(project: Project, revision?: string) {
  const { base } = ground(project);
  if (revision && revision !== base)
    throw Error("主工作树基线已改变，请重新对齐");
  return base;
}
export const policyFiles = [
  "Design.md",
  "Rules.md",
  ".agents/skills/ui-lab-design/SKILL.md",
];
export const policyDirs = [
  ".agents",
  ".agents/skills",
  ".agents/skills/ui-lab-design",
];
export function documentParents(dir: string, name: string, create = false) {
  if (name !== policyFiles[2]) return;
  for (const segment of policyDirs) {
    const folder = path.join(dir, segment);
    if (!fs.lstatSync(folder, { throwIfNoEntry: false }) && create)
      fs.mkdirSync(folder, { mode: 0o700 });
    const stat = fs.lstatSync(folder, { throwIfNoEntry: false });
    if (stat && (!stat.isDirectory() || fs.realpathSync(folder) !== folder))
      throw Error("规则目录不可重定向");
  }
}
export function checkedFile(dir: string, relative: string) {
  if (
    !safeRelative(relative) ||
    (!policyFiles.includes(relative) &&
      !/\.[cm]?[jt]sx?$|\.css$/.test(relative))
  )
    throw Error("文件类型或位置不允许写入");
  documentParents(dir, relative);
  const name = path.resolve(dir, relative);
  if (
    !inside(dir, name) ||
    fs.realpathSync(dir) !== dir ||
    (relative !== policyFiles[2] &&
      fs.realpathSync(path.dirname(name)) !== path.dirname(name))
  )
    throw Error("文件路径发生重定向");
  const stat = fs.lstatSync(name, { throwIfNoEntry: false });
  if (
    stat &&
    (!stat.isFile() || stat.nlink !== 1 || fs.realpathSync(name) !== name)
  )
    throw Error("目标不是独立常规文件");
  return name;
}
export function bytesAt(dir: string, relative: string) {
  const file = checkedFile(dir, relative);
  return fs.existsSync(file) ? fs.readFileSync(file) : null;
}
export const fileHash = (content: Buffer | null) =>
  content === null ? "absent" : sha(content);
export function assertSnapshot(dir: string, files: Record<string, string>) {
  for (const [name, expected] of Object.entries(files)) {
    if (fileHash(bytesAt(dir, name)) !== expected)
      throw Error("文件已发生变化 · " + name);
  }
}
const generated =
  /^(?:node_modules(?:\/|$)|\.next(?:\/|$)|\.ui-lab-dev(?:\/|$)|next-env\.d\.ts$|tsconfig\.tsbuildinfo$|AGENTS\.md$|CLAUDE\.md$)/;
const ownedTrees = () => mkdir(path.join(lab, "desktop/.local/trees"));

export class CandidateTree {
  readonly dir: string;
  readonly dependencyLink: string;
  readonly target: string;
  private seed: Record<string, string> = {};
  private edits: Record<string, string> = {};
  private retained = false;
  private released = false;
  private constructor(
    readonly project: Project,
    readonly base: string,
    readonly branch: string,
    readonly tree: string,
    readonly record: string,
  ) {
    this.dir = path.join(tree, path.relative(project.repository!, project.dir));
    this.dependencyLink = path.join(this.dir, "node_modules");
    this.target = dependencies(project.dir);
  }
  static create(project: Project, base: string, id: string, record: string) {
    const repo = project.repository!;
    const active = ground(project);
    if (active.base !== base) throw Error("工作树基线已改变");
    const head = active.head;
    if (!/^[0-9a-f-]{36}$/.test(id)) throw Error("候选编号无效");
    const tree = path.join(ownedTrees(), id);
    const branch = "ui-lab/" + id;
    if (fs.existsSync(tree)) throw Error("候选目录已存在");
    const rows = git(repo, "ls-tree", "-rz", head).split("\0").filter(Boolean);
    for (const row of rows) {
      const file = row.slice(row.indexOf("\t") + 1);
      if (
        !row.startsWith("100") ||
        /(?:^|\/)(?:\.env(?:\.|$)|\.npmrc$|\.ssh\/|credentials?\.json$|tokens?\.json$|secrets?\.|.*\.(?:pem|key|pfx|p12)$)/i.test(
          file,
        )
      )
        throw Error(
          "仓库含敏感路径、子模块或链接，请使用不含这些条目的前端快照",
        );
    }
    const lease = new CandidateTree(project, head, branch, tree, record);
    git(repo, "worktree", "add", "--quiet", "-b", branch, tree, head);
    try {
      if (
        !inside(tree, lease.dependencyLink) ||
        fs.realpathSync(lease.dir) !== lease.dir
      )
        throw Error("候选前端目录无效");
      fs.symlinkSync(lease.target, lease.dependencyLink, "dir");
      const overlay: Record<string, string> = {};
      for (const [name, digest] of Object.entries(active.hashes)) {
        const bytes = fs.readFileSync(checkedFile(project.dir, name));
        if (sha(bytes) !== digest) throw Error("写回后基线被更改");
        overlay[name] = bytes.toString("utf8");
      }
      if (Object.keys(overlay).length) {
        lease.write(overlay);
        lease.seed = { ...active.hashes };
      }
      lease.save();
      return lease;
    } catch (error) {
      lease.cleanup();
      throw error;
    }
  }
  private save() {
    writeJson(this.record, {
      branch: this.branch,
      base: this.base,
      tree: this.tree,
      dir: this.dir,
      retained: this.retained,
      released: this.released,
      edits: this.edits,
    });
  }
  retain() {
    this.retained = true;
    this.save();
  }
  get hashes() {
    return { ...this.edits };
  }
  get files() {
    return Object.keys(this.edits).filter(
      (k) => this.edits[k] !== this.seed[k],
    );
  }
  write(files: Record<string, string>) {
    if (this.retained || this.released) throw Error("工作树已交接或释放");
    for (const [name, content] of Object.entries(files)) {
      const file = checkedFile(this.dir, name);
      const before = bytesAt(this.dir, name);
      if (before?.equals(Buffer.from(content))) continue;
      documentParents(this.dir, name, true);
      const tmp = file + ".ui-lab-tmp";
      fs.writeFileSync(tmp, content, {
        flag: "wx",
        mode: before ? fs.statSync(file).mode & 0o777 : 0o644,
      });
      try {
        fs.renameSync(tmp, file);
      } finally {
        fs.rmSync(tmp, { force: true });
      }
      this.edits[name] = sha(content);
    }
    if (!Object.keys(this.edits).length) throw Error("模型未产生有效源码变更");
    this.save();
  }
  inspect() {
    if (
      this.released ||
      !inside(ownedTrees(), this.tree) ||
      fs.realpathSync(this.tree) !== this.tree ||
      git(this.tree, "rev-parse", "--show-toplevel") !== this.tree ||
      git(this.tree, "branch", "--show-current") !== this.branch ||
      git(this.tree, "rev-parse", "HEAD") !== this.base
    )
      throw Error("候选分支已发生变化，保留工作树");
    if (git(this.tree, "diff", "--cached", "--name-only", "-z"))
      throw Error("候选暂存区已修改，保留工作树");
    if (
      !fs
        .lstatSync(this.dependencyLink, { throwIfNoEntry: false })
        ?.isSymbolicLink() ||
      fs.realpathSync(this.dependencyLink) !== this.target
    )
      throw Error("依赖指向已改变");
    const prefix = path.relative(this.tree, this.dir);
    const changed = git(
      this.tree,
      "diff",
      "--name-only",
      "--no-ext-diff",
      "-z",
      this.base,
    )
      .split("\0")
      .filter(Boolean);
    const extras = git(this.tree, "ls-files", "--others", "--directory", "-z")
      .split("\0")
      .filter(Boolean);
    // Git collapses untracked directories. Only accept the exact managed skill
    // beneath a newly created .agents path, never unrelated files.
    for (const folder of [...extras]) {
      const relative = path.relative(prefix || ".", folder);
      if (
        !folder.endsWith("/") ||
        !policyDirs.includes(relative) ||
        !Object.hasOwn(this.edits, policyFiles[2]!)
      )
        continue;
      extras.splice(
        extras.indexOf(folder),
        1,
        ...git(this.tree, "ls-files", "--others", "-z", "--", folder)
          .split("\0")
          .filter(Boolean),
      );
    }
    for (const file of [...changed, ...extras]) {
      const local = path.relative(prefix || ".", file);
      if (
        !Object.hasOwn(this.edits, local) &&
        !(extras.includes(file) && generated.test(local))
      )
        throw Error("候选含额外修改，保留工作树 · " + local);
    }
    assertSnapshot(this.dir, this.edits);
  }
  cleanup() {
    if (this.released || this.retained) return;
    try {
      this.inspect();
      git(this.project.repository!, "worktree", "remove", "--force", this.tree);
      git(
        this.project.repository!,
        "update-ref",
        "-d",
        "refs/heads/" + this.branch,
        this.base,
      );
      this.released = true;
    } catch {
      // A hand-edited or moved directory belongs to its user. Never force-clean it.
      this.retained = true;
    }
    this.save();
  }
}
