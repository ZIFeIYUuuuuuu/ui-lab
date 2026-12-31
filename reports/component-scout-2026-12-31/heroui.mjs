import assert from "node:assert/strict";
import { expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { verify } from "./browser.mjs";

const airports = JSON.parse(
  readFileSync("components/generative-canvas/rep-live-heroui-routes/assets/airports.json", "utf8"),
);
const symbols = JSON.parse(
  readFileSync("components/select/rep-live-heroui-emoji/assets/emoji.json", "utf8"),
);
const values = Object.values(symbols).flat();
assert.equal(values.length, 1906);
assert.equal(new Set(values.map((row) => row[0])).size, values.length);
assert(values.filter((row) => row[3]).every((row) => row[3].length === 5 && row[3].every(Boolean)));

function distance(from, to) {
  const [firstLon, firstLat] = airports[from].coordinates.map((amount) => (amount * Math.PI) / 180);
  const [lastLon, lastLat] = airports[to].coordinates.map((amount) => (amount * Math.PI) / 180);
  const angle =
    Math.sin((lastLat - firstLat) / 2) ** 2 +
    Math.cos(firstLat) * Math.cos(lastLat) * Math.sin((lastLon - firstLon) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(angle)));
}
async function clearLabels(frame) {
  const full = await frame.locator(".flight-map").evaluate((node) => {
    const labels = [node.querySelector(".flight-summary"), ...node.querySelectorAll("text")].map(
      (label) => label.getBoundingClientRect(),
    );
    return labels.every((box, index) =>
      labels
        .slice(index + 1)
        .every(
          (other) =>
            box.right <= other.left + 1 ||
            box.left >= other.right - 1 ||
            box.top >= other.bottom - 1 ||
            box.bottom <= other.top + 1,
        ),
    );
  });
  assert(full);
}
await verify({
  "generative-canvas/rep-live-heroui-routes": async (page, frame, mode) => {
    const globe = frame.getByRole("region", { name: "Rotate globe" });
    const button = (name) => frame.getByRole("button", { name, exact: true });
    const path = frame.locator(".continents");
    await expect(globe).toHaveAttribute("data-zoom", "1.000");
    await expect(path).toHaveAttribute("d", /^M/);
    const original = await path.getAttribute("d");
    await clearLabels(frame);
    await button("DXB Dubai").hover();
    await expect(frame.locator(".port-info")).toContainText("Dubai");
    await button("DXB Dubai").click();
    await expect(globe).toHaveAttribute("data-longitude", "55.371");
    await expect(globe).toHaveAttribute("data-latitude", "25.250");
    await button("Reset globe").click();
    await expect(path).toHaveAttribute("d", original);
    await button("All routes").click();
    await expect(frame.locator(".flight-row")).toHaveCount(6);
    for (const [from, to] of [
      ["SFO", "HND"],
      ["HND", "SIN"],
      ["JFK", "LHR"],
      ["CDG", "DXB"],
      ["DXB", "SIN"],
      ["SIN", "SYD"],
    ]) {
      await expect(button(from + " to " + to)).toContainText(
        distance(from, to).toLocaleString("en-US") + " km",
      );
    }
    await button("All routes").click();
    if (mode === "narrow") await button("SFO to HND").tap();
    else await button("SFO to HND").click();
    await expect(globe).toHaveAttribute("data-zoom", "1.120");
    assert(Math.abs(Number(await globe.getAttribute("data-longitude"))) > 160);
    const arc = frame.locator('.route-line[data-route="0"]');
    await expect(arc).toHaveAttribute("stroke-width", "3");
    assert(
      await arc.evaluate((el) => {
        const terminals = ["SFO", "HND"].map((code) =>
          document.querySelector('[data-port="' + code + '"]'),
        );
        if (!terminals.every(Boolean)) return false;
        return terminals.every((terminal, index) => {
          const point = el
            .getPointAtLength(el.getTotalLength() * index)
            .matrixTransform(el.getScreenCTM());
          const rect = terminal.getBoundingClientRect();
          return (
            Math.hypot(point.x - rect.left - rect.width / 2, point.y - rect.top - rect.height / 2) < 1
          );
        });
      }),
    );
    await button("Zoom in").click();
    await expect(globe).toHaveAttribute("data-zoom", "1.680");
    await button("Zoom out").click();
    await expect(globe).toHaveAttribute("data-zoom", "1.120");
    const before = await path.getAttribute("d");
    const box = await globe.boundingBox();
    await page.mouse.move(box.x + box.width * 0.68, box.y + box.height * 0.7);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.6, { steps: 14 });
    await page.mouse.up();
    await expect(path).not.toHaveAttribute("d", before);
    const moved = await path.getAttribute("d");
    await globe.press("ArrowRight");
    await expect(path).not.toHaveAttribute("d", moved);
    await globe.press("Home");
    await expect(path).toHaveAttribute("d", original);
    await clearLabels(frame);
  },
  "select/rep-live-heroui-emoji": async (page, frame, mode) => {
    const input = frame.getByRole("searchbox", { name: "Search emoji" });
    const grid = frame.getByRole("grid", { name: "Emoji grid" });
    const chosen = frame.getByLabel("Selected emoji");
    const button = (name) => frame.getByRole("button", { name, exact: true });
    const cells = grid.getByRole("gridcell");
    const check = async (name) => {
      await input.fill(name);
      await expect(cells).toHaveText(["🧑‍🚀", "👨‍🚀", "👩‍🚀", "🚀"]);
    };
    await expect(cells.first()).toHaveText("😀");
    assert((await cells.count()) <= 78);
    await check("rocket");
    await check("火箭");
    for (let step = 0; step < 3; step++) await input.press("ArrowRight");
    await input.press("Enter");
    await expect(chosen).toHaveText("🚀");
    await input.press("Escape");
    await button("Animals & Nature").click();
    await expect(button("Animals & Nature")).toHaveAttribute("aria-pressed", "true");
    await expect(grid.getByRole("gridcell", { name: "dog face", exact: true })).toBeInViewport();
    await button("Select skin tone").click();
    await frame.getByRole("menuitemradio", { name: "Medium", exact: true }).click();
    await expect(button("Select skin tone")).toHaveText("✋🏽");
    await input.fill("挥手");
    await expect(cells).toHaveCount(1);
    await expect(cells.first()).toHaveText("👋🏽");
    if (mode === "narrow") await cells.first().tap();
    else await cells.first().click();
    await expect(chosen).toHaveText("👋🏽");
    await cells.first().click();
    await button("Frequently Used").click();
    await expect(cells).toHaveText(["👋🏽", "🚀"]);
    await input.fill("no-such-unicode-name");
    await expect(cells).toHaveCount(0);
    await expect(grid).toContainText("No emoji found");
    await button("Clear search").click();
    await grid.press("End");
    await expect(cells.last()).toHaveText(values.at(-1)[0]);
    await expect(button("Flags")).toHaveAttribute("aria-pressed", "true");
    await grid.press("Home");
    await expect(cells.first()).toHaveText("😀");
    await button("Select skin tone").click();
    await page.keyboard.press("Escape");
    await expect(frame.getByRole("menu")).toHaveCount(0);
  },
});
