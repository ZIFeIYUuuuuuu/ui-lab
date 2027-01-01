import assert from "node:assert/strict";
import { expect } from "@playwright/test";
import { verify, center, drag } from "./browser.mjs";

async function fit(frame) {
  await expect
    .poll(() =>
      frame.locator(".react-flow__node").evaluateAll(
        (nodes) =>
          nodes.length > 0 &&
          nodes.every((node) => {
            const box = node.getBoundingClientRect();
            return (
              getComputedStyle(node).visibility === "visible" &&
              box.left >= 1 &&
              box.top >= 1 &&
              box.right <= innerWidth - 1 &&
              box.bottom <= innerHeight - 1
            );
          }),
      ),
    )
    .toBe(true);
}
const piece = (frame, id) => frame.locator('.react-flow__node[data-id="' + id + '"]');
async function linesClear(frame) {
  const paths = frame.locator(".react-flow__edge-path");
  await expect(paths).toHaveCount(7);
  const intersections = await paths.evaluateAll((paths) => {
    const boxes = [...document.querySelectorAll(".route-port")].map((card) =>
      card.getBoundingClientRect(),
    );
    return paths
      .filter((path) => {
        const matrix = path.getScreenCTM();
        for (let step = 0; step < path.getTotalLength(); step += 2) {
          const { x, y } = path.getPointAtLength(step).matrixTransform(matrix);
          if (
            boxes.some(
              (rect) =>
                x > rect.left + 1 && x < rect.right - 1 && y > rect.top + 1 && y < rect.bottom - 1,
            )
          )
            return true;
        }
        return false;
      })
      .map((path) => path.id);
  });
  assert.deepEqual(intersections, []);
}

await verify({
  "gesture-physics/rep-live-xyflow-group": async (page, frame) => {
    await fit(frame);
    const box = piece(frame, "box");
    const first = piece(frame, "first");
    const second = piece(frame, "second");
    const initial = await box.boundingBox();
    const [originX, originY] = await center(second);
    await drag(
      page,
      second,
      initial.x + initial.width * 0.74 - originX,
      initial.y + initial.height * 0.7 - originY,
    );
    await expect(frame.locator("output")).toContainText("2 nodes");
    const before = await center(first),
      joined = await center(second);
    await page.mouse.move(initial.x + initial.width * 0.2, initial.y + initial.height * 0.16);
    await page.mouse.down();
    await page.mouse.move(initial.x + initial.width * 0.37, initial.y + initial.height * 0.16, {
      steps: 12,
    });
    await page.mouse.up();
    const shift = (await center(first))[0] - before[0];
    assert(shift > 10);
    assert(Math.abs((await center(second))[0] - joined[0] - shift) < 2);
    const [newLeft, newTop] = await center(second);
    await drag(page, second, originX - newLeft, originY - newTop);
    await expect(frame.locator("output")).toContainText("1 node");
    await frame.getByLabel("Reset grouping").click();
    await fit(frame);
    await second.press("Enter");
    for (let step = 0; step < 7; step++) await second.press("Shift+ArrowLeft");
    await expect(frame.locator("output")).toContainText("2 nodes");
    await second.press("Shift+ArrowRight");
    await expect(frame.locator("output")).toContainText("1 node");
  },
  "toolbar/rep-live-xyflow-control": async (page, frame) => {
    const shape = frame.locator(".edge-stroke").nth(1);
    const initial = await shape.getAttribute("d");
    const first = frame.getByLabel("Insert Bezier point 1");
    await drag(page, first, 28, 32);
    const grip = frame.getByLabel("Bezier point 1", { exact: true });
    await expect(grip).toBeVisible();
    assert.notEqual(await shape.getAttribute("d"), initial);
    await expect(frame.locator(".edge-insert")).toHaveCount(2);
    await grip.press("Delete");
    await expect(shape).toHaveAttribute("d", initial);
    await frame.getByRole("button", { name: "Linear", exact: true }).click();
    await expect(frame.locator(".edge-grip")).toHaveCount(6);
    await frame.getByLabel("Reset edges").click();
    await expect(first).toBeVisible();
  },
  "generative-canvas/rep-live-xyflow-routes": async (page, frame) => {
    await fit(frame);
    await linesClear(frame);
    const connection = frame.locator('.react-flow__edge[data-id="1-5"] path').first();
    const before = await connection.getAttribute("d");
    const obstacle = piece(frame, "4");
    const box = await obstacle.boundingBox();
    await drag(page, obstacle, box.width * 1.6, -box.height * 1.97);
    await expect.poll(async () => (await obstacle.boundingBox()).y).toBeLessThan(box.y - box.height);
    await expect.poll(() => connection.getAttribute("d")).not.toBe(before);
    await linesClear(frame);
    await frame.getByLabel("Reset routes").click();
    await expect(connection).toHaveAttribute("d", before);
    await fit(frame);
  },
  "data-list/rep-live-xyflow-tree": async (page, frame) => {
    await fit(frame);
    const count = frame.locator("output");
    await expect(count).toContainText("6 visible");
    await frame.getByLabel("Expand 2", { exact: true }).click();
    await expect(count).toContainText("7 visible");
    await frame.getByLabel("Add child to 2", { exact: true }).click();
    await expect(count).toContainText("8 visible");
    await fit(frame);
    await frame.getByLabel("Collapse 1", { exact: true }).click();
    await expect(count).toContainText("4 visible");
    await frame.getByLabel("Expand 1", { exact: true }).click();
    await expect(count).toContainText("8 visible");
    await frame.getByLabel("Reset tree").click();
    await expect(count).toContainText("6 visible");
  },
});
