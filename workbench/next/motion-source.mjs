import { spring } from "motion";
import { parse } from "@babel/parser";
import { transform } from "lightningcss";
import { hash, read, lab } from "./host.mjs";
import { reference } from "../server/component-catalog.mjs";
import { compatible, sourceOnly } from "./interactions.mjs";
import { byReference } from "../sdk/interaction-registry.js";
import path from "node:path";
import fs from "node:fs";

// The registry snapshots reviewed shader/animation values, including non-JS
// expressions. Never evaluate an implementation to obtain a motion parameter.
function curve(config) {
  const raw = spring({ keyframes: [0, 1], ...config }).toString();
  const split = raw.indexOf("ms ");
  const easing = raw.slice(split + 3);
  const duration = Number(raw.slice(0, split));
  if (!(duration > 0) || !easing.startsWith("linear(") || !easing.endsWith(")"))
    throw Error("Motion 未生成完整弹簧曲线");
  return { duration, easing };
}
const checked = new Map();
export function motionSource(id) {
  const recipe = byReference.get(id);
  if (!recipe) throw Error("交互未登记，请重新选取");
  const ref = reference(id);
  const name = recipe.source.file;
  const file = path.join("components", id, name);
  const absolute = path.join(lab, file);
  const files = ref.manifest.files;
  if (
    ![files.entry, files.styles, ...(files.files || [])].includes(name) ||
    fs.realpathSync(absolute) !== absolute
  )
    throw Error("交互来源不在组件清单内");
  const code = read(absolute);
  const digest = hash(code);
  if (digest !== recipe.source.digest)
    throw Error(ref.zhName + " 源码摘要已变，请重新核对适配");
  if (!checked.has(digest)) {
    const tokens = [];
    if (file.endsWith(".css")) {
      transform({
        filename: file,
        code: Buffer.from(code),
        visitor: {
          Declaration(decl) {
            if (
              decl.property === "transition" &&
              decl.value[0]?.duration?.value
            )
              tokens.push(JSON.stringify(decl.value[0]));
          },
        },
      });
    } else {
      const ast = parse(code, {
        sourceType: "unambiguous",
        plugins: ["jsx", "typescript"],
        attachComment: false,
      });
      for (const statement of ast.program.body) {
        const node = statement.declaration ?? statement;
        if (node.type !== "VariableDeclaration") continue;
        for (const { id: key, init } of node.declarations) {
          if (!init || !key.name) continue;
          if (init.type === "NumericLiteral")
            tokens.push(key.name + "=" + init.value);
          if (init.type !== "ObjectExpression") continue;
          const fields = init.properties.filter(
            (p) =>
              p.type === "ObjectProperty" && p.value.type === "NumericLiteral",
          );
          if (fields.length)
            tokens.push(
              key.name +
                "=" +
                JSON.stringify(
                  Object.fromEntries(
                    fields.map((p) => [p.key.name, p.value.value]),
                  ),
                ),
            );
        }
      }
    }
    tokens.unshift(JSON.stringify(recipe.params));
    checked.set(digest, tokens.slice(0, 10));
  }
  return { file, digest, tokens: checked.get(digest) };
}
function compile(item) {
  const recipe = byReference.get(item.id);
  if (!recipe || recipe.kind !== item.kind || recipe.handler === "source")
    throw Error("此交互需要桌面源码迁移，请重新选择");
  const { spring: config, timing, ...params } = recipe.params;
  return {
    ...item,
    ...motionSource(item.id),
    ...params,
    timing: config ? curve(config) : timing,
  };
}
export function motions(p, opts) {
  if (p.kind === "sheet" || !opts.amount) return [];
  if (sourceOnly(opts.refs))
    throw Error("弹性拖选需要改写选中状态，请使用桌面工作台的源码抽卡");
  const picks = compatible(opts.target, opts.refs, opts.locks, opts.regions);
  if (!opts.refs.length && opts.intent) {
    const score = (m) =>
      [...m.name].filter((c) => opts.intent.includes(c)).length;
    picks.sort((a, b) => score(b) - score(a));
  }
  return picks.map(compile);
}
export function playbackMotion(m) {
  const resolved = compile(m);
  if (resolved.digest !== m.digest) throw Error("交互来源已变，请重新抽卡");
  return resolved;
}
export function attach(v, target, motion, amount) {
  v.refs = [motion.id, ...v.refs.filter((id) => id !== motion.id)];
  v.rules.push({
    slot: motion.slot,
    selector: target.parts[motion.slot],
    owner: target.selector,
    style: {
      "--uil-interaction": motion.id + "@" + amount + ":" + motion.digest,
    },
    tail: "",
    media: "",
    motion: { ...motion, amount },
  });
}
