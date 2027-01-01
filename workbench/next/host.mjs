import { groups, recipes, byReference } from "../sdk/interaction-registry.js";
import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
export const lab = fileURLToPath(new URL("../../", import.meta.url));
const profile = process.env.UI_LAB_PROFILE || "";
if (profile && !/^[a-z0-9-]{1,60}$/.test(profile))
  throw Error("工作台配置名称无效");
export const storage = path.join(lab, "workbench/.local/next", profile);
export const hash = (data) => createHash("sha256").update(data).digest("hex");
export const read = (f) => fs.readFileSync(f, "utf8");
export function atomic(file, data) {
  const tmp = file + "." + randomUUID() + ".tmp";
  fs.writeFileSync(tmp, data, { flag: "wx" });
  try {
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
export function configs() {
  if (!fs.existsSync(storage)) return [];
  return fs
    .readdirSync(storage)
    .filter((s) => /^next-[a-f0-9]{16}\.json$/.test(s))
    .map((s) => JSON.parse(read(path.join(storage, s))));
}
export function describe(p) {
  const { id, name, route } = p;
  return {
    id,
    name,
    route,
    source: p.kind === "sheet" ? p.file : p.dir,
    kind: p.kind || "next",
  };
}
export function locations(p) {
  if (p.kind === "sheet") {
    const layout = path.resolve(lab, p.source),
      file = path.resolve(lab, p.file);
    if (
      ![layout, file].every(
        (f) =>
          f.startsWith(lab) &&
          fs.realpathSync(f) === f &&
          fs.statSync(f).isFile(),
      ) ||
      !file.endsWith(".css")
    )
      throw Error("网页文件位置已改变");
    return { layout, file };
  }
  const root = fs.realpathSync(p.dir);
  const layout = path.join(root, p.app, "layout.tsx"),
    file = path.join(root, p.app, "ui-lab-effects.tsx");
  if (
    root !== p.dir ||
    !["src/app", "app"].includes(p.app) ||
    fs.realpathSync(layout) !== layout ||
    fs.lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink()
  )
    throw Error("宿主路径已改变");
  return { layout, file };
}
export function snapshot(p) {
  const { layout, file } = locations(p);
  return {
    layout: read(layout),
    effects: fs.existsSync(file) ? read(file) : null,
  };
}
export function revision(p) {
  if (p.kind === "sheet") {
    const { layout, file } = locations(p);
    return hash(
      JSON.stringify([
        read(layout),
        read(file),
        ...(p.contextFiles || []).map((f) => read(path.join(lab, f))),
      ]),
    );
  }
  const sum = createHash("sha256");
  const src = path.join(p.dir, p.app === "app" ? "app" : "src");
  for (const name of fs.readdirSync(src, { recursive: true }).sort()) {
    if (!/\.(?:tsx?|jsx?|css|scss)$/.test(name)) continue;
    const file = path.join(src, name);
    if (fs.realpathSync(file) !== file) throw Error("源码路径发生重定向");
    sum.update(name).update(fs.readFileSync(file));
  }
  return sum.digest("hex");
}
export function mount(layout) {
  if (!/<\/body>/.test(layout) || layout.includes("UiLabEffects"))
    throw Error("需要未接入的 Next 根布局及完整 body");
  return layout
    .replace(/<\/body>/, "<UiLabEffects />\n      </body>")
    .replace(
      /^import /m,
      'import UiLabEffects from "./ui-lab-effects";\nimport ',
    );
}
export function motionRuntime() {
  // Embed a typed projection of the same contract in standalone accepted TSX.
  const bindings = Object.fromEntries(
    Object.entries(recipes)
      .filter(([, r]) => r.handler !== "source")
      .map(([kind, { group, handler, id, options = {} }]) => [
        kind,
        { group, handler, id, options },
      ]),
  );
  return [
    "const motionBindings = " + JSON.stringify(bindings) + " as const;",
    "const motionGroups = " + JSON.stringify(groups) + " as const;",
    ...[
      "motion-runtime.ts",
      "group-runtime.ts",
      "navigation-runtime.ts",
      "pointer-runtime.ts",
    ].map((name) => read(path.join(lab, "workbench/next", name))),
  ].join("\n");
}
export function component(body) {
  return read(path.join(lab, "workbench/next/runtime.tsx"))
    .replace("// MOTION_RUNTIME", motionRuntime)
    .replace("// EFFECTS", () => body);
}
export function publish(p, before, designs) {
  if (p.kind === "sheet") {
    const base = before.effects.split("/* ui-lab:composition */")[0].trimEnd();
    if (designs.some((d) => d.behavior))
      throw Error("独立 HTML 宿主只接受样式和布局");
    return {
      layout: before.layout,
      effects:
        base +
        "\n\n/* ui-lab:composition */\n" +
        designs.map((d) => d.css).join("\n") +
        "\n",
    };
  }
  const notices = new Set();
  for (const d of designs) {
    const id = d.motion?.id;
    if (!id || !byReference.has(id)) continue;
    const folder = path.join(lab, "components", id);
    const file = fs
      .readdirSync(folder)
      .find((x) => /^LICENSE(?:\.md)?$/.test(x));
    if (file)
      notices.add(
        "/* " +
          id +
          "\n" +
          read(path.join(folder, file)).replaceAll("*/", "* /") +
          "\n*/",
      );
  }
  const body =
    "const designs: Design[] = " +
    JSON.stringify(
      designs.map(({ route, selector, css, behavior, motion }) => ({
        motion:
          motion &&
          Object.fromEntries(
            Object.entries(motion).filter(([k]) =>
              [
                "id",
                "kind",
                "amount",
                "timing",
                "limit",
                "width",
                "step",
                "cap",
                "tilt",
                "shift",
                "travel",
                "reach",
              ].includes(k),
            ),
          ),
        route,
        selector,
        css,
        behavior,
      })),
      null,
      2,
    ) +
    ";\n    return present(designs.filter(d=>d.route===path),false);";
  const next = {
    layout: before.effects === null ? mount(before.layout) : before.layout,
    effects: [...notices, component(body)].join("\n"),
  };
  // Use the project's formatter when installed. Refuse to produce invalid TSX.
  const prettier = path.join(p.deps, "node_modules/.bin/prettier");
  if (fs.existsSync(prettier))
    for (const key of ["layout", "effects"]) {
      const r = spawnSync(prettier, ["--parser", "typescript"], {
        input: next[key],
        encoding: "utf8",
        cwd: p.dir,
        timeout: 15000,
      });
      if (r.status !== 0) throw Error("宿主格式检查失败");
      next[key] = r.stdout;
    }
  return next;
}
export async function replaceHost(p, before, after) {
  if (JSON.stringify(snapshot(p)) !== JSON.stringify(before))
    throw Error("源文件已改变，取消写入");
  const { layout, file } = locations(p);
  if (p.kind === "sheet") {
    atomic(file, after.effects);
    return;
  }
  if (after.effects === null) {
    atomic(layout, after.layout);
    // Let the dev bundler drop the old import before removing the module.
    await new Promise((resolve) => setTimeout(resolve, 1800));
    if (
      read(layout) !== after.layout ||
      fs.realpathSync(file) !== file ||
      read(file) !== before.effects
    )
      throw Error("撤销期间文件已变，保留现场，请检查宿主");
    try {
      fs.unlinkSync(file);
    } catch (e) {
      atomic(layout, before.layout);
      throw e;
    }
  } else {
    if (before.effects === null)
      fs.writeFileSync(file, after.effects, { flag: "wx" });
    else atomic(file, after.effects);
    try {
      if (after.layout !== before.layout) atomic(layout, after.layout);
    } catch (e) {
      if (before.effects === null) fs.unlinkSync(file);
      else atomic(file, before.effects);
      throw e;
    }
  }
}
