import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { Project } from "../shared/contracts";
import {
  git,
  safeDirectory,
  safeRelative,
  sha,
  storage,
  writeJson,
  inside,
} from "./paths";

const saved = z.array(z.object({ dir: z.string().min(1), route: z.string() }));
const projectsFile = path.join(storage, "projects.json");
export function safeRoute(route: string) {
  if (
    !/^\/(?!\/)[a-zA-Z0-9_./-]*(?:#\/[a-zA-Z0-9_./-]*)?$/.test(route) ||
    route.includes("..") ||
    route.includes("/.") ||
    /^\/(api|auth|graphql)(?:\/|$)/.test(route)
  )
    throw Error("请输入本地前端路由，例如 /login");
  return route;
}
function framework(dir: string) {
  const manifest = path.join(dir, "package.json");
  if (
    !fs.statSync(manifest, { throwIfNoEntry: false })?.isFile() ||
    fs.realpathSync(manifest) !== manifest
  )
    return null;
  const pkg = JSON.parse(fs.readFileSync(manifest, "utf8"));
  const modules = { ...pkg.dependencies, ...pkg.devDependencies };
  if (modules.next) return "Next.js" as const;
  if (modules.vite && fs.existsSync(path.join(dir, "index.html")))
    return "Vite" as const;
  return null;
}
export function projectAt(base: string, entry?: string): Project {
  const root = safeDirectory(base);
  const candidates = ["", "frontend", "web", "apps/web", "client"].map((name) =>
    path.join(root, name),
  );
  const dir = candidates.find(
    (candidate) =>
      fs.existsSync(candidate) &&
      fs.realpathSync(candidate) === candidate &&
      framework(candidate),
  );
  if (!dir)
    throw Error(
      "未找到已安装的 Vite 或 Next.js 前端，请选择包含 package.json 的网页目录",
    );
  const kind = framework(dir)!;
  const route = safeRoute(
    entry ??
      (kind === "Next.js" &&
      ["src/app/login/page.tsx", "app/login/page.tsx"].some((file) =>
        fs.existsSync(path.join(dir, file)),
      )
        ? "/login"
        : "/"),
  );
  const project: Project = {
    id: sha(dir).slice(0, 16),
    dir,
    name: path.basename(dir === root ? dir : root),
    route,
    framework: kind,
    branch: "无 Git",
    clean: false,
    repository: null,
  };
  try {
    const repo = safeDirectory(git(dir, "rev-parse", "--show-toplevel"));
    if (repo !== dir && !inside(repo, dir)) throw Error("Git 根目录异常");
    project.repository = repo;
    project.branch =
      git(dir, "branch", "--show-current") ||
      git(dir, "rev-parse", "--short", "HEAD");
    project.clean = !git(
      repo,
      "status",
      "--porcelain",
      "--untracked-files=normal",
    );
  } catch {
    project.clean = false;
  }
  return project;
}
export class ProjectList {
  all: Project[] = [];
  constructor() {
    if (fs.existsSync(projectsFile)) {
      const rows = saved.parse(
        JSON.parse(fs.readFileSync(projectsFile, "utf8")),
      );
      for (const row of rows) {
        try {
          this.all.push(projectAt(row.dir, row.route));
        } catch {
          /* an unplugged disk must not block opening another project */
        }
      }
    }
  }
  register(dir: string, route?: string) {
    const project = projectAt(dir, route);
    this.all = [project, ...this.all.filter((row) => row.id !== project.id)];
    writeJson(
      projectsFile,
      this.all.map(({ dir, route }) => ({ dir, route })),
    );
    return project;
  }
  byId(id: string) {
    const project = this.all.find((row) => row.id === id);
    if (!project) throw Error("请先登记项目");
    return project;
  }
  refresh() {
    this.all = this.all.map((row) => {
      try {
        return projectAt(row.dir, row.route);
      } catch {
        return { ...row, clean: false };
      }
    });
  }
}
export function dependencies(dir: string) {
  const folder = path.join(dir, "node_modules");
  if (!fs.existsSync(folder)) throw Error("未找到项目依赖，请先在宿主安装依赖");
  return safeDirectory(folder);
}
export function plainFiles(dir: string) {
  const names: string[] = [];
  const walk = (folder: string) => {
    for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, item.name),
        name = path.relative(dir, full);
      if (!safeRelative(name) || item.isSymbolicLink()) continue;
      if (item.isDirectory()) walk(full);
      if (item.isFile()) names.push(name);
      if (names.length > 18000) throw Error("目录过大，请选择更具体的前端目录");
    }
  };
  walk(dir);
  return names;
}
