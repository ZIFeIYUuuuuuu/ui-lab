import fs from "node:fs";
import path from "node:path";
import { transformWithEsbuild } from "vite";
import { parse } from "@babel/parser";
import { dataPath, validateData } from "./g2-data.mjs";
const root = process.argv[2];
const read = (file) => fs.readFileSync(file, "utf8");
const source = path.join(root, "sources/antv");
const spec = {
  ...JSON.parse(read(path.join(source, "ref.json"))),
  license: "MIT",
  notes:
    "取自 AntV G2 官方示例和同目录的双语说明。独立画布按容器调整尺寸，保留示例的标记、编码、变换、图例与交互设置。",
};
const examples = "site/examples/";
const base = path.join(source, "src", examples);
const allowed = new Set([
  "@antv/g2",
  "@antv/g",
  "d3-array",
  "d3-regression",
  "d3-scale-chromatic",
  "d3-interpolate",
  "topojson-client",
]);
const datasets = JSON.parse(read(path.join(root, "g2-data/manifest.json")));
const records = new Map(datasets.filter((entry) => entry.sha256).map((entry) => [entry.url, entry]));
const skipped = [],
  accepted = [];
const sources = fs
  .readdirSync(base, { recursive: true })
  .filter((file) => /\/demo\/[^/]+\.ts$/.test(file))
  .sort();
const slug = (word) =>
  word
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const used = new Set();
for (const relative of sources) {
  const file = examples + relative;
  const [topic, family, , title] = relative.split("/");
  try {
    const config = JSON.parse(read(path.join(base, topic, family, "demo/meta.json"))).demos.find(
      (row) => row.filename === title,
    );
    if (!config?.title?.zh || !config?.title?.en) throw Error("Missing editorial details");
    if (["style", "threed", "intelligent", "renderer", "algorithm"].includes(topic))
      throw Error("Renderer or style");
    if (
      /^(?:animation|animate|logo|texture|custom-style|font)/i.test(title) ||
      /(?:自定义颜色|自定义配色|图案填充|自定义字体|圆角|最小高度|最大宽度|动态排序|跳过动画|渐变色|样式设置|纯色|渲染器)/.test(
        config.title.zh,
      )
    )
      throw Error("Presentation only");
    const raw = read(path.join(base, relative));
    let { code } = await transformWithEsbuild(raw, relative, {
      target: "es2022",
      legalComments: "none",
    });
    if (
      /(?:\b(?:mock|fake|fixture|stub)\w*\b|setTimeout|setInterval|Math\.random|window\.|(?:\bfetch|prompt|alert|eval|confirm|open|write|requestAnimationFrame)\s*\(|navigator\.|\.innerHTML\s*=|new Image\(|document\.(?!getElementById\("container"\))|<iframe|localStorage|sessionStorage|\.animate\([^)]+infinite|\bloop:\s*true)/i.test(
        code,
      )
    )
      throw Error("Not a standalone static dataset");
    const ast = parse(code, { sourceType: "module" });
    for (const decl of ast.program.body) {
      if (decl.type === "ImportDeclaration" && !allowed.has(decl.source.value))
        throw Error("External module");
    }
    const ctor = ast.program.body
      .flatMap((node) => node.declarations || [])
      .filter(
        (row) =>
          row.id?.name === "chart" &&
          row.init?.type === "NewExpression" &&
          row.init.callee?.name === "Chart",
      );
    if (ctor.length !== 1 || !/^chart\.render\(\);$/m.test(code))
      throw Error("Multiple or dynamic charts");
    const object = ctor[0].init.arguments[0];
    if (
      object.type !== "ObjectExpression" ||
      !object.properties.some((e) => e.key?.name === "container" && e.value?.value === "container")
    )
      throw Error("Missing container");
    const values = object.properties
      .filter((prop) => !["width", "height", "autoFit"].includes(prop.key?.name))
      .map((prop) => code.slice(prop.start, prop.end));
    code =
      code.slice(0, object.start) +
      "{\n  " +
      [...values, "autoFit: true"].join(",\n  ") +
      "\n}" +
      code.slice(object.end);
    const urls = Array.from(new Set(code.match(/https?:\/\/[^"'\s]+/g) || []));
    const assets = {};
    const provenance = [];
    for (const url of urls) {
      if (!records.has(url)) throw Error("Unapproved or missing data");
      const disk = dataPath(root, url);
      const sha = validateData(fs.readFileSync(disk), url);
      if (sha !== records.get(url).sha256) throw Error("Dataset changed");
      const asset = "assets/" + path.basename(disk);
      code = code.replaceAll('"' + url + '"', 'new URL("./' + asset + '", import.meta.url).href');
      assets[asset] = disk;
      provenance.push({ file: asset, url, sha256: sha });
    }
    if (/https?:\/\/|(?:\b(?:src|image|href)\s*:\s*["']\/\/)/.test(code))
      throw Error("Remote reference");
    const id = [topic, family === topic ? "" : family, path.basename(title, ".ts")]
      .filter(Boolean)
      .map(slug)
      .join("-");
    const tag = config.title.zh.trim() + "|" + config.title.en.trim().toLowerCase();
    if (used.has(tag)) throw Error("Same named upstream example");
    used.add(tag);
    const corrected = {
      板子图: "带状面积图",
      微妙级区间条形图: "微秒级区间条形图",
      行矩行分面: "行列分面矩阵",
      矩行分面: "矩形分面",
      "Wind Rose": "风向频率玫瑰图",
      条帧动画: "柱形图关键帧过渡",
      二维: "二维单元图",
      嵌套: "嵌套单元图",
      共享尺寸定义域: "尺寸共享的单元图",
      共享数据定义域: "数据共享的单元图",
      滑动: "滑动区间筛选",
      选择: "点击选择数据项",
      高亮: "悬停高亮数据项",
      图例: "交互式图例",
      带子散点图: "分组条带散点图",
      自定义渲染内容: "自定义悬浮提示内容",
    };
    const titleZh = corrected[config.title.zh.trim()] || config.title.zh.trim();
    const summary = config.openGraph?.description?.zh
      ?.trim()
      .replace(config.title.zh.trim(), titleZh)
      .replace("。提供完整源码与可运行图表。", "。")
      .replace(/，?(?:包含|附带|提供)(?:完整|可运行的)?源码与运行结果。$/, "。");
    const notes =
      spec.notes +
      (urls.length
        ? " 数据与上游示例一致，来源地址和对应文件的 SHA-256 记录在 data-sources.json。"
        : "");
    const css =
      "#container { position:relative; width:100%; height:clamp(220px,calc(100dvh - 36px),640px); }\n";
    const markup =
      '<div id="container" role="img" aria-label="' +
      config.title.zh.replaceAll('"', "&quot;") +
      '"></div>';
    const extra = urls.length ? { "data-sources.json": JSON.stringify(provenance, null, 2) + "\n" } : {};
    accepted.push({
      key: "antv",
      family: "Chart",
      detail: family,
      file,
      category: "data-visualization",
      format: "canvas",
      id,
      name: config.title.en.trim(),
      zhName: titleZh,
      summary,
      notes,
      css,
      vanilla: true,
      code,
      markup,
      assets,
      extra,
    });
  } catch (error) {
    skipped.push([file, error.message.split("\n")[0]]);
  }
}
fs.writeFileSync(
  path.join(root, "pools/antv.json"),
  JSON.stringify({ spec, accepted, failed: skipped }),
);
const breakdown = {};
for (const [, why] of skipped) breakdown[why] = (breakdown[why] || 0) + 1;
console.log("G2", sources.length, "examples", accepted.length, "eligible", breakdown);
