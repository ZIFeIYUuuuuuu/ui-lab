// Reproduce two real applications in independent, disposable Git repositories.
// Source bytes are copied without intervention. Never modify the origin.
import { execFileSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
const root = fs.realpathSync(".");
const output = path.join(root, "workbench/.local/desktop-hosts");
const evidence = path.join(root, "reports/desktop-2026-12-22/phase2");
const source = path.join(
  homedir(),
  ".cache/ui-lab-workspace-dec21/moyag-frontend",
);
const dependencies = path.join(homedir(), "Projects/hongwei_agent/frontend");
const git = (cwd, ...args) =>
  execFileSync("/usr/bin/git", ["-c", "core.hooksPath=/dev/null", ...args], {
    cwd,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  }).trim();
const sha = (file) =>
  createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const exclude = (file) =>
  /^(?:\.git|\.env.*|node_modules|\.next|\.DS_Store|.*\.(?:pem|key|p12|sqlite3?)|\.?npmrc|credentials[.\-].*|(?:secret|token)s?\.json)$/i.test(
    path.basename(file),
  );
fs.mkdirSync(output, { recursive: true });
fs.mkdirSync(evidence, { recursive: true });
const receipts = [];
for (const [id, route, dep] of [
  ["Fieldnotes", "/", root],
  ["Moyag OS", "/login", dependencies],
]) {
  const dir = path.join(output, id);
  const isNext = dep !== root;
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
    if (isNext) {
      if (
        sha(path.join(source, "pnpm-lock.yaml")) !==
        sha(path.join(dep, "pnpm-lock.yaml"))
      )
        throw Error("依赖锁不一致");
      for (const file of [
        "src",
        "next.config.ts",
        "tsconfig.json",
        "package.json",
        "pnpm-lock.yaml",
      ]) {
        fs.cpSync(path.join(source, file), path.join(dir, file), {
          recursive: true,
          filter: (f) => !exclude(f) && !fs.lstatSync(f).isSymbolicLink(),
        });
      }
    } else {
      const files = [
        "index.html",
        "demo-lab",
        "knowledge",
        "catalog",
        "vite.config.js",
        "package.json",
        "pnpm-lock.yaml",
        "workbench/server",
        "workbench/native-pages.js",
        "workbench/motion/plugin.mjs",
        "workbench/terms/index.json",
        "components/_shared",
        "components/tokens.css",
        "components/registry.json",
        "components/categories.json",
        "public",
      ];
      const names = git(
        root,
        "ls-tree",
        "-r",
        "--name-only",
        "4a71b2f",
        "--",
        ...files,
      ).split("\n");
      if (names.some((name) => name.split("/").some(exclude)))
        throw Error("不可导出私密文件");
      const archive = execFileSync(
        "/usr/bin/git",
        ["archive", "4a71b2f", "--", ...files],
        { cwd: root, maxBuffer: 128 * 1024 * 1024 },
      );
      execFileSync("/usr/bin/tar", ["-xf", "-"], { cwd: dir, input: archive });
    }
    git(dir, "init", "-q", "-b", "main");
    fs.writeFileSync(
      path.join(dir, ".git/info/exclude"),
      "/node_modules\n.next/\n*.tsbuildinfo\nnext-env.d.ts\ndist/\n.DS_Store\n",
    );
    git(dir, "add", "--all");
    git(
      dir,
      "-c",
      "user.name=UI Lab",
      "-c",
      "user.email=ui-lab@localhost",
      "-c",
      "commit.gpgsign=false",
      "commit",
      "-qm",
      "Untouched " + id + " front-end source snapshot",
    );
    fs.symlinkSync(
      path.join(dep, "node_modules"),
      path.join(dir, "node_modules"),
      "dir",
    );
  }
  const file = isNext
    ? "src/app/login/login-form.tsx"
    : "demo-lab/src/main.jsx";
  const expected = isNext
    ? sha(path.join(source, file))
    : createHash("sha256")
        .update(execFileSync("/usr/bin/git", ["show", "4a71b2f:" + file]))
        .digest("hex");
  const actual = sha(path.join(dir, file));
  if (expected !== actual || git(dir, "status", "--porcelain"))
    throw Error("快照已改变，拒绝覆盖 " + id);
  receipts.push({
    id,
    dir,
    route,
    revision: git(dir, "rev-parse", "HEAD"),
    files: git(dir, "ls-files").split("\n").length,
    source: isNext ? source : "ui-lab@4a71b2f",
    file,
    expected,
    actual,
    clean: true,
  });
}
fs.writeFileSync(
  path.join(evidence, "hosts.json"),
  JSON.stringify(receipts, null, 2),
);
console.log(receipts);
