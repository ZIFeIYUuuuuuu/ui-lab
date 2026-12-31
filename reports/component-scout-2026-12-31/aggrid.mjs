import { expect } from "@playwright/test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { verify, center, drag } from "./browser.mjs";

const id = "data-list/rep-live-aggrid-charts";
const snapshot = JSON.parse(readFileSync("components/" + id + "/repositories.json", "utf8"));
const { rows } = snapshot;
const text = (value) => value.toLocaleString("en-US");

async function columns(chart, name, values) {
  const paths = chart.locator('.recharts-bar-rectangle path[name="' + name + '"]');
  await expect(paths).toHaveCount(values.length);
  await expect
    .poll(() => paths.evaluateAll((nodes) => nodes.every((node) => node.getBBox().height > 0)))
    .toBe(true);
  const heights = await paths.evaluateAll((nodes) => nodes.map((node) => node.getBBox().height));
  const reference = heights[0] / values[0];
  for (const [index, value] of values.entries())
    assert(Math.abs(heights[index] - value * reference) < 0.2);
}

await verify({
  [id]: async (page, frame, mode) => {
    const chart = frame.getByRole("dialog", { name: "Range Chart" });
    const command = (name) => frame.getByRole("button", { name, exact: true });
    const option = (name) => frame.getByRole("menuitem", { name, exact: true });
    const cell = (row, column) => frame.locator('[data-cell="' + row + "," + column + '"]');
    const selected = frame.locator('[role=gridcell][aria-selected="true"]');
    const stats = frame.locator(".range-stats output");
    await expect(selected).toHaveCount(8);
    await columns(
      chart,
      "Stars",
      rows.slice(0, 4).map((row) => row.stars),
    );
    await columns(
      chart,
      "Forks",
      rows.slice(0, 4).map((row) => row.forks),
    );
    await command("Series Stars").click();
    await expect(chart).toHaveAttribute("data-series", "forks");
    await columns(
      chart,
      "Forks",
      rows.slice(0, 4).map((row) => row.forks),
    );
    await command("Series Stars").click();
    const before = await chart.boundingBox();
    await drag(page, frame.getByLabel("Move chart"), mode === "narrow" ? -12 : -42, -22);
    await expect.poll(async () => (await chart.boundingBox()).y).toBeLessThan(before.y - 10);
    const handle = await frame.getByLabel("Resize chart").boundingBox();
    const edge = handle.x + handle.width * 0.85,
      bottom = handle.y + handle.height * 0.85;
    await page.mouse.move(edge, bottom);
    await page.mouse.down();
    await page.mouse.move(edge - 20, bottom - 18, { steps: 12 });
    await page.mouse.up();
    await expect.poll(async () => (await chart.boundingBox()).width).toBeLessThan(before.width - 10);
    const resized = await chart.boundingBox();
    await command("Maximize chart").click();
    await expect.poll(async () => (await chart.boundingBox()).width).toBeGreaterThan(resized.width + 15);
    await command("Restore chart").click();
    await expect
      .poll(async () => Math.abs((await chart.boundingBox()).width - resized.width))
      .toBeLessThan(2);
    await command("Switch to line").click();
    await expect(chart.locator(".recharts-line-curve")).toHaveCount(2);
    await command("Close chart").click();
    await expect(chart).toHaveCount(0);
    await page.mouse.move(...(await center(cell(1, 1))));
    await page.mouse.down();
    await page.mouse.move(...(await center(cell(4, 2))), { steps: 11 });
    await page.mouse.up();
    const expected = rows.slice(1, 5);
    await expect(selected).toHaveCount(8);
    await expect(cell(1, 0)).toHaveAttribute("aria-selected", "false");
    await expect(cell(1, 1)).toHaveAttribute("aria-selected", "true");
    await expect(cell(4, 2)).toHaveAttribute("aria-selected", "true");
    const sum = expected.reduce((value, row) => value + row.forks + row.watchers, 0);
    await expect(stats).toContainText("Sum " + text(sum));
    await cell(2, 1).click({ button: "right" });
    await option("Chart Range").click();
    await option("Column").click();
    await option("Stacked").click();
    await expect(chart).toHaveAttribute("data-kind", "Stacked");
    await expect(chart).toHaveAttribute("data-series", "forks,watchers");
    await columns(
      chart,
      "Forks",
      expected.map((row) => row.forks),
    );
    await columns(
      chart,
      "Watchers",
      expected.map((row) => row.watchers),
    );
    await chart.press("Escape");
    await expect(chart).toHaveCount(0);
    await cell(0, 0).click();
    await cell(0, 0).press("Shift+ArrowDown");
    await cell(1, 0).press("Shift+ArrowRight");
    await expect(selected).toHaveCount(4);
    await cell(1, 1).press("Shift+F10");
    await option("Chart Range").press("ArrowRight");
    await option("Line").click();
    await expect(chart.locator(".recharts-line-curve")).toHaveCount(2);
    await expect(chart).toHaveAttribute("data-rows", "2");
    await command("Close chart").click();
    if (mode === "narrow") await command("Chart Range").tap();
    else await command("Chart Range").click();
    await option("Column").click();
    await option("Grouped").click();
    await columns(
      chart,
      "Stars",
      rows.slice(0, 2).map((row) => row.stars),
    );
    await command("Close chart").click();
    await command("Reset range").click();
    await expect(selected).toHaveCount(8);
  },
});
