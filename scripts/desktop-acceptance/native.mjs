import assert from "node:assert/strict";
import { sleep } from "./session.mjs";
export async function guest(s, index = -1) {
  const info = await s.geometry();
  const id = info.views.at(index)?.id;
  assert.ok(id, "no active native view");
  const origin = await s.app.evaluate(
    ({ webContents }, id) => webContents.fromId(id).getURL(),
    id,
  );
  const pages = s.app
    .context()
    .pages()
    .filter((page) => page.url() === origin);
  if (pages.length <= 1) return pages[0];
  for (const page of pages) {
    const session = await s.app.context().newCDPSession(page);
    const { targetInfo } = await session.send("Target.getTargetInfo");
    await session.detach();
    const match = await s.app.evaluate(
      async ({ webContents }, id) =>
        (
          await webContents
            .fromId(id)
            .debugger.sendCommand("Target.getTargetInfo")
        ).targetInfo.targetId,
      id,
    );
    if (match === targetInfo.targetId) return page;
  }
  throw Error("No native guest matched");
}
export async function point(s, selector, rx = 0.5, ry = 0.5, index = -1) {
  const page = await guest(s, index);
  const locator = page.locator(selector).first();
  await locator.waitFor();
  await locator.scrollIntoViewIfNeeded();
  await sleep(100);
  const bounds = await locator.boundingBox();
  const css = await page.evaluate(() => ({
    width: innerWidth,
    height: innerHeight,
  }));
  const view = (await s.geometry()).views.at(index);
  const scale = view.bounds.width / css.width;
  return {
    page,
    locator,
    scale,
    bounds,
    x: Math.round((bounds.x + rx * bounds.width) * scale),
    y: Math.round((bounds.y + ry * bounds.height) * scale),
  };
}
export async function pick(s, selector, rx, ry, file) {
  const { page, x, y } = await point(s, selector, rx, ry);
  await s.button("拾取").click();
  await s.waitFor((state) => state.picking);
  await page.mouse.move(x, y);
  if (file) await s.capture(file);
  await page.mouse.click(x, y);
  const current = await s.waitFor((state) => !state.picking);
  if (current.notice?.level === "error") throw Error(current.notice.message);
  assert.ok(current.target);
  return current.target;
}
export async function measureLayout(s) {
  await sleep(300);
  const geometry = await s.geometry();
  const boxes = await s.page.evaluate(() => {
    const rect = (element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    return {
      slot: rect(document.querySelector(".native-slot")),
      panels: [
        ...document.querySelectorAll(
          ".sidebar,.inspector,.deck,.toolbar,.statusbar,.notice,.pair-head",
        ),
      ].map((el) => ({ name: el.className, ...rect(el) })),
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  const intersection = (a, b) =>
    Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  assert.equal(boxes.overflow, 0);
  const views = [];
  for (let i = 0; i < geometry.views.length; i++) {
    const view = geometry.views[i],
      rect = view.bounds;
    const overlap = boxes.panels.reduce(
      (total, box) => total + intersection(box, rect),
      0,
    );
    assert.equal(overlap, 0);
    assert.equal(intersection(boxes.slot, rect), rect.width * rect.height);
    assert.ok(view.debug);
    const page = await guest(s, i);
    const inside = await page.evaluate(() => {
      const live = Array.from(
        document.querySelectorAll("button,a[href],summary,[role=button]"),
      ).filter((node) => {
        const r = node.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.height > 0 &&
          r.y >= 0 &&
          r.bottom <= innerHeight &&
          r.x >= 0 &&
          r.right <= innerWidth &&
          node.checkVisibility() &&
          !node.matches(":disabled")
        );
      });
      const reachable = live.filter((node) => {
        const r = node.getBoundingClientRect();
        return node.contains(
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
        );
      });
      return {
        width: innerWidth,
        height: innerHeight,
        visible: live.length,
        reachable: reachable.length,
        overlays: document.querySelectorAll(".nl-notice,.nl-deck,.nl-dock")
          .length,
      };
    });
    assert.equal(inside.overlays, 0);
    assert.ok(inside.visible > 0);
    views.push({ ...view, overlap, inside });
  }
  if (views.length === 2) {
    assert.equal(views[0].inside.width, views[1].inside.width);
    assert.equal(intersection(views[0].bounds, views[1].bounds), 0);
  }
  return { window: geometry.rect, boxes, views };
}
export async function chooseReference(s, id) {
  await s.button("组件").click();
  const search = s.page.getByLabel("搜索组件");
  await search.fill(id);
  const row = s.page.locator('[data-reference="' + id + '"]');
  await row.waitFor();
  if ((await row.getAttribute("aria-pressed")) !== "true") await row.click();
  await s.waitFor((state) => state.references.includes(id));
  await s.button("抽卡").click();
}
