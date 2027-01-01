import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { session, sleep } from "./session.mjs";
import { measureLayout, guest, pick, chooseReference } from "./native.mjs";
import { exercise, targets } from "./actions.mjs";
import { interactionEntries } from "../../workbench/sdk/interaction-registry.js";
import { write } from "./receipts.mjs";

const phaseSix = process.argv.includes("--scan");
const phaseFive = process.argv.includes("--decision") || phaseSix;
const s = await session(
  phaseSix ? "scan-native" : phaseFive ? "decision-native" : "native-actions",
  phaseFive,
);
const filter = process.argv
  .slice(2)
  .filter((name) => name !== "--decision" && name !== "--scan");
const folder = path.join(
  "reports",
  phaseSix
    ? "scan-2026-12-31"
    : phaseFive
      ? "decision-2026-12-31"
      : "continuous-2026-12-23",
  "actions-" + Date.now(),
);
fs.mkdirSync(folder, { recursive: true });
const rows = [],
  data = { started: new Date().toISOString(), rows };
const persist = () => write(folder, "actions.json", data);
const selectors = {
  button: ".filter-tabs>button:nth-child(2)",
  segments: ".filter-tabs>button:nth-child(2)",
  tools: ".source-section .stage-tools > button:first-child",
  cards: ".catalog-list > article:first-child",
  disclosure: "#knowledge-navigation > details:first-of-type > summary",
};
let previousGroup;
async function openGroup(recipe) {
  if (previousGroup !== recipe.group) {
    const route =
      recipe.group === "tools"
        ? "/#/knowledge/principle/action-hierarchy"
        : "/";
    const current = await s.state();
    if (
      !current.active ||
      current.projects.find((item) => item.id === current.active)?.route !==
        route
    ) {
      if (!current.active) await s.mount("Fieldnotes");
      const active = await s.state();
      if (active.projects.find((p) => p.id === active.active).route !== route) {
        await s.page.getByLabel("宿主路由").fill(route);
        await s.page.getByLabel("宿主路由").press("Enter");
        await s.waitFor(
          (state) => state.url !== active.url && state.server === "ready",
          60000,
        );
        await sleep(700);
      }
    }
    const page = await guest(s);
    await page.locator(selectors[recipe.group]).first().waitFor();
    if (recipe.group === "tools") {
      await page.locator(".example-stage").first().waitFor();
      await page
        .locator(".source-section .stage-tools > button:last-child:enabled")
        .waitFor();
    }
    await page.evaluate(() => scrollTo(0, 0));
    await sleep(200);
    const target = await pick(
      s,
      selectors[recipe.group],
      0.25,
      0.42,
      folder + "/pick-" + recipe.group + ".png",
    );
    if (recipe.group !== "button" && recipe.group !== target.groupKind) {
      const group = target.parentGroups.find(
        (group) => group.groupKind === recipe.group,
      );
      assert.ok(group, JSON.stringify(target.parentGroups));
      await s.page
        .locator(".selection button.text-action")
        .filter({ hasText: "选择所在分组" })
        .nth(
          target.parentGroups.findIndex(
            (item) => item.selector === group.selector,
          ),
        )
        .click();
      await s.waitFor((state) => state.target?.selector === group.selector);
    }
    await s.button("快速预览").click();
    await s.waitFor((state) => state.track === "quick");
    previousGroup = recipe.group;
  }
}
try {
  console.log(folder);
  await s.resize(1920, 1080);
  await s.mount("Fieldnotes");
  await s.button("收起项目栏").click();
  await s.page.getByLabel("预览视口").selectOption("0");
  await s.waitFor((state) => state.viewport === 0);
  data.geometry = await measureLayout(s);
  const [{ bounds, inside }] = data.geometry.views;
  assert.ok(bounds.width >= 1280 && inside.width === bounds.width);
  console.log("native width", inside.width);
  for (const kind of Object.keys(targets)) {
    const recipe = interactionEntries.find((entry) => entry.kind === kind);
    if (filter.length && !filter.includes(kind)) continue;
    for (const mode of ["no-preference", "reduce"]) {
      const row = { kind, mode, ref: recipe.id, passed: false };
      rows.push(row);
      try {
        if ((await s.state()).current !== "original") {
          await s.page.locator(".deck .versions button").first().click();
          await s.waitFor((state) => state.current === "original");
        }
        await openGroup(recipe);
        const current = await s.state();
        if (current.motion !== mode) {
          await s.button(mode === "reduce" ? "普通动态" : "减弱动态").click();
          await s.waitFor((state) => state.motion === mode);
        }
        const selected = await s.state();
        assert.ok(
          selected.compatible.includes(recipe.id),
          JSON.stringify(selected.compatible),
        );
        assert.ok(
          selected.references.every((id) => selected.compatible.includes(id)),
          "上一个选区留下不可用的参考",
        );
        for (const id of selected.references.filter((id) => id !== recipe.id)) {
          const item = await s.page.evaluate(
            async (id) =>
              (await window.workbench.start()).catalog.find(
                (row) => row.id === id,
              ).name,
            id,
          );
          await s.page
            .locator(".references .ref-row")
            .filter({ hasText: item })
            .first()
            .click();
          await s.waitFor((state) => !state.references.includes(id));
        }
        await chooseReference(s, recipe.id);
        await s.button("预览 1 版").click();
        const shown = await s.waitFor(
          (state) => state.current === recipe.id || !!state.notice?.level,
          18000,
        );
        if (shown.notice?.level === "error") throw Error(shown.notice.message);
        assert.equal(shown.current, recipe.id);
        row.audit = shown.cards[0].audit;
        assert.equal(row.audit.length, 2);
        const host = await guest(s);
        const actual = await host.evaluate(() =>
          matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "reduce"
            : "no-preference",
        );
        assert.equal(actual, mode);
        const capture = async (name) =>
          s.capture(folder + "/" + name + "-" + mode + ".png");
        row.observations = await exercise(host, kind, mode, capture);
        await s.page.locator(".deck .versions button").first().click();
        await s.waitFor((state) => state.current === "original");
        assert.equal(await host.locator("[data-uil-owned]").count(), 0);
        row.passed = true;
      } catch (error) {
        row.error = error.message.slice(0, 250);
        row.line = error.stack
          .split("\n")
          .find((line) => line.includes("mjs:"));
        await s
          .capture(folder + "/failure-" + kind + "-" + mode + ".png")
          .catch(() => {});
        previousGroup = undefined;
      }
      console.log(kind, mode, row.passed ? "PASS" : row.error, row.line ?? "");
      persist();
    }
  }
} finally {
  data.errors = s.errors;
  persist();
  await s.close();
}
assert.ok(rows.every((row) => row.passed));
