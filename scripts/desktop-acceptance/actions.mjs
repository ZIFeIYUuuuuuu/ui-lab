import assert from "node:assert/strict";

export const targets = {
  outline: ".filter-tabs > button:nth-of-type(2)",
  beam: ".filter-tabs > button:nth-of-type(2)",
  magnet: ".filter-tabs > button:nth-of-type(2)",
  fluid: "#knowledge-navigation",
  direction: "#knowledge-navigation",
  expand: "#knowledge-navigation",
  glow: ".catalog-list",
  edge: ".catalog-list",
  comet: ".catalog-list",
  reflow: ".catalog-list",
  slide: ".filter-tabs",
  prism: ".filter-tabs",
  locate: ".catalog-list",
  warm: ".source-section .stage-tools",
  grace: ".source-section .stage-tools",
  palette: ".source-section .stage-tools",
};

export async function exercise(page, kind, mode, capture) {
  const reduced = mode === "reduce";
  const selected = page.locator(targets[kind]);
  const owned = page.locator("[data-uil-owned]");
  const feedback = page.locator('[data-uil-motion="' + kind + '"]');
  const animationCount = () =>
    page.evaluate(
      (kind) =>
        document.getAnimations().filter((a) => a.id === "ui-lab:" + kind)
          .length,
      kind,
    );
  const wait = (ms) => page.waitForTimeout(ms);
  const observations = {};
  const animate = async () => {
    if (!reduced)
      await page.waitForFunction(
        (kind) =>
          document.getAnimations().some((a) => a.id === "ui-lab:" + kind),
        kind,
        { timeout: 1400 },
      );
    observations.animations = await animationCount();
    if (reduced) assert.equal(observations.animations, 0);
  };
  const move = async (node, x, y = 0.48) => {
    const rect = await node.boundingBox();
    assert.ok(rect);
    await page.mouse.move(rect.x + rect.width * x, rect.y + rect.height * y);
    await wait(64);
  };
  const focused = (locator) =>
    locator.evaluate((element) => element === document.activeElement);
  const leave = async () => {
    await page.mouse.move(12, 12);
    await wait(50);
  };
  const reset = async () => {
    await leave();
    assert.equal(await feedback.count(), 0);
  };
  if (["magnet", "beam", "outline", "comet", "edge", "glow"].includes(kind)) {
    const node = ["glow", "edge", "comet"].includes(kind)
      ? selected.locator("article").first()
      : selected;
    await move(node, 0.12);
    if (reduced) {
      assert.equal(await feedback.count(), 0);
      assert.equal(await animationCount(), 0);
      assert.equal(
        await node.evaluate((el) =>
          el.getAnimations().some((a) => a.id.startsWith("ui-lab:")),
        ),
        false,
      );
      await move(node, 0.86);
      observations.reduced = "pointer motion suppressed";
    } else if (kind === "outline") {
      await animate();
      assert.equal(await feedback.locator("i").count(), 4);
      await wait(410);
      assert.ok(
        await feedback
          .locator("i")
          .last()
          .evaluate((el) => {
            const value = getComputedStyle(el).transform;
            return value === "none" || new DOMMatrix(value).isIdentity;
          }),
      );
    } else if (kind === "beam" || kind === "glow") {
      const offset = () =>
        feedback
          .locator("i")
          .first()
          .evaluate((el) => el.style.backgroundPosition);
      const from = await offset();
      await move(node, 0.8, 0.55);
      observations.offsets = [from, await offset()];
      assert.notEqual(...observations.offsets);
      if (kind === "glow") assert.equal(await feedback.locator("i").count(), 2);
    } else {
      await animate();
      const transform = () =>
        node.evaluate((node, kind) => {
          const el = kind === "edge" ? node.firstElementChild : node;
          const css = getComputedStyle(el);
          return kind === "comet" ? css.transform : css.translate;
        }, kind);
      observations.first = await transform();
      assert.notEqual(observations.first, "none");
      if (kind === "edge") await leave();
      await move(node, 0.86, 0.62);
      await wait(130);
      observations.second = await transform();
      assert.notEqual(observations.first, observations.second);
    }
    await capture(kind);
    await reset();
    if (["comet", "edge", "magnet"].includes(kind)) {
      await wait(1150);
      assert.equal(await animationCount(), 0);
    }
  } else if (kind === "reflow") {
    const row = selected.locator(":scope>article").nth(1);
    const anchor = row.locator("a").first();
    const pin = selected.locator("aside[data-uil-owned] button").nth(1);
    const top = await row.evaluate((el) => el.getBoundingClientRect().top);
    await pin.click();
    assert.equal(await row.getAttribute("data-uil-starred"), "");
    await animate();
    await wait(reduced ? 0 : 600);
    observations.top = [
      top,
      await row.evaluate((el) => el.getBoundingClientRect().top),
    ];
    assert.ok(observations.top[1] < top);
    await capture(kind);
    await anchor.focus();
    await page.keyboard.press("p");
    assert.equal(await row.getAttribute("data-uil-starred"), null);
    assert.ok(await focused(anchor));
  } else if (["fluid", "direction", "expand"].includes(kind)) {
    const items = selected.locator(":scope>details>summary");
    const first = items.first(),
      next = items.nth(1);
    if (kind === "fluid") {
      await first.hover();
      await wait(40);
      if (!reduced) assert.equal(await feedback.count(), 1);
      await next.hover();
      await animate();
      await next.focus();
      await wait(620);
      if (!reduced) {
        const [a, b] = await Promise.all([
          feedback.boundingBox(),
          next.boundingBox(),
        ]);
        assert.ok(Math.abs(a.y - b.y) < 2);
        observations.alignment = Math.abs(a.y - b.y);
      }
    }
    if (kind === "expand") {
      const search = page.getByRole("button", { name: "查找快捷任务" });
      await search.click();
      const field = page.getByRole("searchbox", { name: "搜索快捷任务" });
      await field.press("Escape");
      assert.equal(await search.getAttribute("aria-expanded"), "false");
      await search.click();
      const label = await next.evaluate((el) =>
        el.firstChild.textContent.trim(),
      );
      await field.fill(label);
      await field.press("Enter");
      assert.ok(await focused(next));
      observations.focusReturned = true;
    }
    await next.click();
    assert.equal(await next.evaluate((el) => el.parentElement.open), true);
    if (kind !== "fluid") await animate();
    await capture(kind);
    await next.press("Enter");
    assert.equal(await next.evaluate((el) => el.parentElement.open), false);
    await first.click();
    await first.click();
    assert.equal(await first.evaluate((el) => el.parentElement.open), false);
    observations.toggle = "open/close + reverse";
  } else if (kind === "slide" || kind === "prism") {
    const buttons = selected.locator(":scope>button");
    const initial = await page.locator(".knowledge-row").count();
    await buttons.first().focus();
    await page.keyboard.press("ArrowRight");
    assert.ok(await focused(buttons.nth(1)));
    await page.keyboard.press("Enter");
    await animate();
    assert.equal(await buttons.nth(1).getAttribute("aria-pressed"), "true");
    observations.rows = [initial, await page.locator(".knowledge-row").count()];
    assert.notEqual(...observations.rows);
    await buttons.nth(2).click();
    await buttons.first().click();
    await wait(reduced ? 80 : 720);
    const [pill, active] = await Promise.all([
      feedback.boundingBox(),
      buttons.first().boundingBox(),
    ]);
    assert.ok(
      pill &&
        active &&
        Math.abs(pill.x - active.x) < 1 &&
        Math.abs(pill.y - active.y) < 1,
    );
    assert.equal(
      await feedback.evaluate((el) => getComputedStyle(el).pointerEvents),
      "none",
    );
    observations.pill = pill;
    await capture(kind);
  } else if (kind === "locate" || kind === "palette") {
    const cards = kind === "locate";
    const trigger = selected.getByRole("button", {
      name: cards ? "查找本页卡片" : "查找工具",
    });
    const options = cards
      ? selected.locator(":scope>article h2>a")
      : selected.locator(":scope>button:enabled");
    await trigger.click();
    await animate();
    const input = page.getByRole("combobox", {
      name: cards ? "查找本页卡片" : "查找工具",
    });
    await input.press("Escape");
    await trigger.waitFor();
    if (cards) await trigger.click();
    else {
      await options.first().focus();
      await page.keyboard.press("Meta+k");
    }
    const label = await options.nth(1).evaluate((el) => el.textContent.trim());
    await input.fill(label);
    await input.press("ArrowDown");
    await input.press("ArrowUp");
    await capture(kind);
    await input.press("Enter");
    assert.ok(await focused(options.nth(1)));
    assert.equal(await page.locator("dialog[open]").count(), 0);
    observations.focusReturned = true;
  } else if (kind === "warm" || kind === "grace") {
    const buttons = selected.locator(":scope>button");
    const tip = page.locator("[role=tooltip][data-uil-tip]");
    const clear = async () => {
      const overlap = await tip.evaluate((el) => {
        const a = el.getBoundingClientRect();
        return [
          ...document.querySelectorAll(
            "button,a[href],textarea,input,summary,select,[role=button]",
          ),
        ].filter((node) => {
          const b = node.getBoundingClientRect();
          return (
            b.width &&
            b.height &&
            Math.min(a.right, b.right) > Math.max(a.left, b.left) &&
            Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)
          );
        }).length;
      });
      assert.equal(overlap, 0);
      return overlap;
    };
    await buttons.nth(1).waitFor();
    await page.locator(".example-stage").first().waitFor();
    await selected.evaluate((node) => node.scrollIntoView({ block: "center" }));
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(null)),
          ),
        ),
    );
    await leave();
    if (await focused(buttons.nth(1))) await page.keyboard.press("Tab");
    await buttons.first().hover();
    await animate();
    await tip.waitFor();
    observations.overlap = [await clear()];
    await buttons.nth(1).hover();
    for (let i = 0; i < 5; i++) {
      await wait(50);
      observations.overlap.push(await clear());
    }
    await capture(kind);
    await leave();
    await buttons.first().hover();
    await tip.waitFor();
    assert.equal(
      await buttons.first().getAttribute("aria-describedby"),
      await tip.getAttribute("id"),
    );
    await page.keyboard.press("Escape");
    assert.equal(await tip.count(), 0);
    await buttons.nth(1).focus();
    await tip.waitFor();
    assert.equal(
      await buttons.nth(1).getAttribute("aria-describedby"),
      await tip.getAttribute("id"),
    );
    await page.keyboard.press("Escape");
    assert.equal(await tip.count(), 0);
    assert.equal(await buttons.nth(1).getAttribute("aria-describedby"), null);
    observations.escape = "hover and keyboard";
  } else throw Error("Missing gesture: " + kind);
  return observations;
}
