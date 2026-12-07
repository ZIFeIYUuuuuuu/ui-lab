import fs from "node:fs";
import assert from "node:assert/strict";

const dir = "reports/component-interactions";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const inventory = read(dir + "/component-inventory.json");
const index = read("catalog/knowledge-index.json");
const modes = ["desktop", "narrow", "comparison"];
const outcomes = Object.fromEntries(
  modes.map((mode) => [mode, read(dir + "/" + mode + "-journeys.json")]),
);
const families = [
  [18, 19, 20, 39, 47],
  [5, 8, 12, 25, 59, 60, 69, 148],
  [3, 51, 76],
  [6, 53],
  [43, 56],
  [9, 61, 70, 11, 147],
  [1, 67, 121, 133, 145],
  [2, 37, 36, 57, 58],
  [4, 74, 38, 120],
  [7, 10, 42, 49, 63],
  [13, 22, 34, 62, 64, 65],
  [14, 45, 31, 68],
  [15, 52, 54, 66],
  [16, 72, 27, 26, 41],
  [17, 104, 138],
  [21, 28, 90, 151, 97],
  [23, 110, 113, 117],
  [24, 109, 128],
  [29, 86, 88],
  [30, 44, 122, 132],
  [32, 35, 114],
  [33, 46, 116],
  [40, 73, 119],
  [48, 50, 55, 112, 129],
  [71, 131, 142, 154],
  [75, 89, 124, 136],
  [77, 80, 82, 92, 93, 94],
  [78, 103, 111, 141, 153],
  [79, 106, 127, 139],
  [81, 83, 85, 134, 150],
  [84, 87, 123, 135],
  [91, 95, 96, 144, 156],
  [98, 99, 100, 101, 102, 125, 137, 152],
  [105, 107, 108, 126, 140, 149, 146],
  [115, 130, 143, 155],
  [118, 132],
];
const closePairs = new Map([
  [111, 141],
  [141, 153],
  [153, 111],
  [12, 59],
  [59, 12],
  [60, 25],
  [8, 25],
  [25, 60],
  [128, 111],
  [156, 144],
  [144, 156],
  [152, 125],
]);
const esc = (str) =>
  String(str).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const counts = {};
for (const mode of modes) {
  const records = outcomes[mode];
  assert.equal(
    new Set(records.map((r) => r.id + "/" + r.variant)).size,
    index.length * 2,
  );
  counts[mode] = records.filter((r) => r.pass).length;
}
const rows = inventory.map((entry, i) => {
  const unit = index[i];
  assert.equal(entry.id, unit.id);
  const m = read(unit.manifestPath);
  const group = families.find((g) => g.includes(entry.number)) || [];
  const peer =
    closePairs.get(entry.number) ||
    (group.length
      ? group[(group.indexOf(entry.number) + 1) % group.length]
      : null);
  assert(peer, "Missing related task for " + entry.number);
  const comparison = read(index[peer - 1].manifestPath);
  const verified = modes.every((mode) =>
    ["recommended", "avoid"].every((variant) =>
      outcomes[mode].some(
        (r) => r.id === unit.id && r.variant === variant && r.pass,
      ),
    ),
  );
  return {
    ...entry,
    title: unit.name,
    task: m.coreComponent.name,
    operation: m.coreComponent.operation,
    avoid: m.coreComponent.avoid,
    libraries: m.libraries.map((lib) => ({
      name: lib.name,
      version: lib.version,
    })),
    peer: {
      number: peer,
      id: comparison.id,
      task: comparison.coreComponent.name,
      operation: comparison.coreComponent.operation,
    },
    stock: m.coreComponent.stock,
    verified,
  };
});
fs.writeFileSync(dir + "/ledger.json", JSON.stringify(rows, null, 2) + "\n");
const tasks = new Set(rows.map((r) => r.coreDeclaration)).size;
assert.equal(tasks, new Set(rows.map((r) => r.task)).size);
assert.equal(tasks, new Set(rows.map((r) => r.structureHash)).size);
const integrated = rows.filter((r) =>
  r.bindings.some((b) => !b.endsWith("#MantineProvider")),
).length;
const verified = rows.filter((r) => r.verified).length;
const evidenceLinks = modes
  .map(
    (mode, i) =>
      '<a href="' +
      mode +
      '-journeys.json">' +
      ["桌面操作", "窄屏操作", "详情页双侧隔离"][i] +
      " " +
      counts[mode] +
      "/312</a>",
  )
  .join(" · ");
const list = rows
  .map(
    (r) =>
      `<tr id="rule-${r.number}"><th scope="row"><a href="/#/knowledge/${esc(r.id)}">${r.number}. ${esc(r.title)}</a><small>${esc(r.id)}</small></th><td><b>${esc(r.task)}</b><p>${esc(r.operation)}</p><p>反例 · ${esc(r.avoid)}</p></td><td><a href="/${esc(r.entry)}">实现源码</a><p>${r.libraries.map((l) => esc(l.name + "@" + l.version)).join("<br>")}</p><small>${r.bindings.map(esc).join("<br>")}</small></td><td><a href="#rule-${r.peer.number}">${r.peer.number}. ${esc(r.peer.task)}</a><p>${esc(r.peer.operation)}</p></td><td>${r.verified ? "通过" : "有未通过项"}</td></tr>`,
  )
  .join("\n");
fs.writeFileSync(
  dir + "/index.html",
  `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>156 条规则交互验收</title><style>*{box-sizing:border-box}body{margin:0 auto;max-width:1420px;padding:32px 4%;font:16px/1.6 system-ui;color:#203e32}a{color:#176647}small{display:block;overflow-wrap:anywhere}h1{line-height:1.2}table{width:100%;border-collapse:collapse;font-size:14px}td,th{padding:13px;text-align:left;vertical-align:top;border-bottom:1px solid #c9d8d0}thead{background:#edf3ef}td p{margin:6px 0}tr:target{background:#fff5c9}.scroll{overflow:auto}</style><a href="/">返回知识目录</a><h1>156 条规则交互验收</h1><p><a href="../component-similarity/index.html">成品来源与 80% 相似度核查</a>。</p><p>实际引用的不同成品组件 ${new Set(rows.map(r=>r.stock)).size} 个。推荐与反例实操通过 ${verified}/156 条。</p><p>${evidenceLinks} · <a href="ledger.json">逐条台账 JSON</a> · <a href="/libraries/bundled-licenses.md">依赖许可</a></p><p>桌面及 390 × 844 窄屏均使用 Chrome。窄屏拖动发送浏览器触摸事件，键盘和悬停场景使用相应输入。详情页操作其中一侧，同时读取另一侧表单、选择与输出值。<a href="../quality-evolution/routes-independent-components-desktop.json">桌面路由记录</a> · <a href="../quality-evolution/routes-independent-components-mobile.json">窄屏路由记录</a></p><div class="scroll"><table><thead><tr><th>规则</th><th>核心组件与对照操作</th><th>库版本与实际引用</th><th>相近规则的操作</th><th>实操</th></tr></thead><tbody>${list}</tbody></table></div></html>`,
);
console.log({ tasks, integrated, verified, counts });
