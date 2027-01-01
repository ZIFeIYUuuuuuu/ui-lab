import path from "node:path";
import { parse } from "@babel/parser";
import { lab, read, motionRuntime } from "./host.mjs";
import { motions } from "./motion-source.mjs";
import { targetOf, compose, output } from "./composition.mjs";
import { quickDeck } from "./quick.mjs";
import { byReference } from "../sdk/interaction-registry.js";

// Strip module boundaries structurally when sharing client-side declarations
// with an isolated CDP world. Only these local files are ever compiled.
function declarations(file, omit = []) {
  const source = read(path.join(lab, "workbench", file));
  const ast = parse(source, {
    sourceType: "module",
    plugins: ["jsx", "typescript"],
  });
  return ast.program.body
    .flatMap((statement) => {
      if (
        statement.type === "ImportDeclaration" ||
        statement.type === "ExportDefaultDeclaration"
      )
        return [];
      const decl =
        statement.type === "ExportNamedDeclaration"
          ? statement.declaration
          : statement;
      if (!decl || omit.includes(decl.id?.name)) return [];
      return [source.slice(decl.start, decl.end)];
    })
    .join("\n");
}
export function previewProgram(asModule = false) {
  return [
    ...(asModule
      ? ['import {inspect,identify,labelFor} from "../../sdk/inspector.js";']
      : [
          declarations("sdk/interaction-registry.js"),
          declarations("sdk/inspector.js", ["inspectStudio"]),
        ]),
    motionRuntime(),
    declarations("next/runtime.tsx", ["UiLabEffects"]),
    declarations("next/audit.ts"),
    declarations("next/live-check.ts"),
    read(path.join(lab, "workbench/next/preview-controller.ts")),
  ].join("\n");
}
export async function previewScript() {
  const {transformWithEsbuild}=await import('vite');
  const result = await transformWithEsbuild(
    previewProgram(),
    "ui-lab-runtime.ts",
    { loader: "ts", target: "es2022" },
  );
  return "(()=>{" + result.code + "\nreturn createPreviewController();})()";
}
export function quickCandidate(
  raw,
  reference,
  locks = [],
  regions = [],
  amount = 78,
) {
  const target = targetOf(raw);
  const opts = {
    target,
    refs: [reference],
    amount,
    locks,
    regions: regions.map(targetOf),
  };
  const recipe = byReference.get(reference);
  if (!recipe || recipe.handler === "source") throw Error("此交互使用源码抽卡");
  const available = motions({ kind: "native" }, opts);
  if (!available.length) throw Error("当前结构或锁定项不支持此预览");
  const [draft] = quickDeck(opts, available);
  const version = compose(null, target, draft, opts);
  return {
    name: recipe.name,
    id: recipe.id,
    kind: recipe.kind,
    designs: output(version, "/"),
    source: available[0].file,
    digest: available[0].digest,
  };
}
