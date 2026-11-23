// Run with a fresh Playwright Chromium JSON report from the production application.
import { readFileSync, writeFileSync } from "node:fs";

const [reportPath] = process.argv.slice(2);
if (!reportPath) throw new Error("Expected a Playwright Chromium JSON report");
const report = JSON.parse(readFileSync(reportPath, "utf8"));
const runs = new Map();
function collect(suite) {
  for (const spec of suite.specs ?? []) {
    const run = spec.tests.find((test) => test.projectName === "chromium");
    if (run?.status === "expected" && run.results.length === 1 && run.results[0].status === "passed") {
      runs.set(spec.title, `tests/e2e/${spec.file} · ${spec.title}`);
    }
  }
  (suite.suites ?? []).forEach(collect);
}
report.suites.forEach(collect);
if (report.stats.unexpected || report.stats.flaky || report.errors.length) throw new Error("Browser run contains failures");

const results = {};
function record(title, level, cases) {
  const test = runs.get(title);
  if (!test) return;
  for (const [id, behaviors, accessibility = false] of cases) {
    const previous = results[id];
    results[id] = {
      level: Math.max(previous?.level ?? 0, level),
      behaviors: [...(previous?.behaviors ?? []), ...behaviors],
      accessibility: accessibility || Boolean(previous?.accessibility),
      tests: [...(previous?.tests ?? []), test],
    };
  }
}

record("Checkbox and Checkbox Group expose mixed, disabled and feedback states", 2, [
  ["base-ui/checkbox", ["键盘与点击切换", "禁用与状态提示"], true],
  ["base-ui/checkbox-group", ["部分选中、全选、取消全选和计数", "禁用选项"], true],
]);
record("Collapsible runs a height transition and Accordion switches open modes", 2, [
  ["base-ui/collapsible", ["内容随高度改变", "关闭后内容隐藏"], true],
  ["base-ui/accordion", ["单开与多开", "键盘展开"], true],
]);
record("Popover collision and Tooltip keyboard sequence use the actual floating primitives", 2, [
  ["base-ui/popover", ["实际定位翻转", "点击外部、Escape 与归焦"], true],
  ["base-ui/tooltip", ["悬停延迟、键盘聚焦与连续切换", "描述关联"], true],
]);
record("Progress stages and Slider drag, numeric range and arrows are live", 2, [
  ["base-ui/progress", ["进度分段、完成及再次上传"]],
  ["base-ui/slider", ["指针拖动、范围、方向键及禁用"], true],
]);
record("new and recreated showcases preserve their real input and focus behavior", 2, [
  ["shadcn-ui/checkbox", ["键盘切换、禁用和状态反馈"], true],
  ["shadcn-ui/breadcrumb", ["披露、Escape、归焦及当前位置"], true],
  ["base-ui/radio-group", ["键盘选择与当前值"], true],
  ["base-ui/select", ["键盘展开与选择"], true],
  ["radix-ui/alert-dialog", ["初始焦点与确认反馈"], true],
]);
record("Bitmap and computed frames confirm Beam and typography use visible motion", 3, [
  ["magic-ui/border-beam", ["边缘路径真实位移、两帧截图变化、悬停暂停"]],
  ["magic-ui/animated-gradient-text", ["字形渐变变化与减少动态效果"]],
  ["magic-ui/animated-shiny-text", ["高光位置变化与减少动态效果"]],
  ["magic-ui/aurora-text", ["多色位置变化与减少动态效果"]],
]);
record("Marquee motion reverses and Number Ticker reaches its end without repeating", 3, [
  ["magic-ui/marquee", ["轨道平移、反向、悬停暂停"], true],
  ["magic-ui/number-ticker", ["从初值到终值、重播、减少动态效果"], true],
]);
record("Animated Group staggers real entries and Text Effect preserves reading order", 3, [
  ["motion-primitives/animated-group", ["错峰入场、终态保留及重播、减少动态效果"], true],
  ["motion-primitives/text-effect", ["字形模糊揭示、阅读顺序、减少动态效果"], true],
]);
record("Shift Card restores its content and Magnetic returns to center on pointer exit", 2, [
  ["cult-ui/shift-card", ["悬停更换摘要、离开恢复"]],
  ["motion-primitives/magnetic", ["实际指针位移、离开回中"]],
]);
record("supports touch alternatives and real Accordion, Sheet and static controls", 2, [
  ["shadcn-ui/sheet", ["触摸打开、键盘关闭、归焦及减少动态效果"], true],
]);
record("new preview controls and motion are live and a recreated control never exposes upstream code", 2, [
  ["animate-ui/accordion", ["键盘开合、焦点和减少动态效果"], true],
  ["magic-ui/animated-circular-progress-bar", ["键盘推进与进度反馈"], true],
  ["magic-ui/blur-fade", ["入场中的不透明度、终态与重播"], true],
]);

// Dedicated tests only add evidence after the asserted Chromium run passes.
for (const spec of report.suites.flatMap((suite) => suite.specs ?? [])) {
  const run = spec.tests.find((test) => test.projectName === "chromium");
  if (run?.status !== "expected" || run.results.length !== 1 || run.results[0].status !== "passed") continue;
  const annotations = run.annotations.filter(({ type }) => type === "preview-evidence");
  for (const { description } of annotations) {
    const { id, level, behaviors, accessibility } = JSON.parse(description);
    record(spec.title, level, [[id, behaviors, accessibility]]);
  }
}

if (!Object.keys(results).length) throw new Error("No passing interaction cases found");
const viewportRun = [...runs.entries()].find(([name]) => /^audits .* declared states/u.test(name));
const publicViewportRun = runs.get("independent demos load no third-party resources and stay responsive in narrow Chromium");
const ordered = Object.fromEntries(Object.entries(results).sort(([a], [b]) => a.localeCompare(b)).map(([id, result]) =>
  [id, { ...result, narrowViewport: (id.startsWith("aceternity-ui/") ? publicViewportRun : viewportRun?.[1]) ?? null }]));
writeFileSync("apps/web/src/app/component-preview/quality-evidence.json", JSON.stringify({
  browser: "Chromium", checkedAt: report.stats.startTime, results: ordered,
}, null, 2) + "\n");
