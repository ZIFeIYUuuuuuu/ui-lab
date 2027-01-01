import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { session, hosts, sleep } from "./session.mjs";
import { guest } from "./native.mjs";
import { snapshot, preserve, review, commitUndo, write } from "./receipts.mjs";
import { waitForJob } from "./source-flow.mjs";
import { film } from "./movie.mjs";
const i = Number(process.argv[2] || 0),
  mode = process.argv[3];
const host = hosts[i],
  name = host.id;
const targets = i
  ? [".lg-header-caption", ".lg-intro p"]
  : [".catalog-count", ".catalog-heading .intro"];
const folder =
  "reports/notes-2026-12-27/" + name.replaceAll(" ", "-") + "-" + Date.now();
fs.mkdirSync(folder, { recursive: true });
const baseline = snapshot(host);
assert.ok(baseline.clean && baseline.trees === 1);
const s = await session("continuous" + i);
const { page, button, state, waitFor } = s;
const press = (label) => button(label).click();
const board = async (fn, timeout) =>
  (await waitFor((v) => v.board && fn(v.board), timeout)).board;
const open = async () => {
  await press("评论");
  await board((r) => r.key);
  await sleep(400);
  const view = await guest(s);
  await view.locator(".sheet").waitFor({ timeout: 12000 });
  return view;
};
const close = async () => {
  await press("退出评论");
  await waitFor((v) => !v.board);
  await sleep(280);
};
const measure = async () => {
  const p = await guest(s);
  return Promise.all(
    targets.map((sel) =>
      p.locator(sel).evaluate((el) => {
        const c = getComputedStyle(el);
        return [c.fontSize, c.letterSpacing, c.color];
      }),
    ),
  );
};
const capture = (label) => s.capture(folder + "/" + label + ".png");
const clean = (p) =>
  JSON.parse(JSON.stringify(p, (k, v) => (k === "shot" ? !!v : v)));
let visitor, browser, record;
const result = { baseline, errors: s.errors };
try {
  console.log("Folder", folder);
  await s.resize(1440, 900);
  await s.mount(name);
  result.runtime = await s.app.evaluate(({ app }) => ({
    packaged: app.isPackaged,
    electron: process.versions.electron,
  }));

  await open();
  result.originalKey = (await state()).board.key;
  console.log("on original", result.originalKey.slice(0, 8));
  if (mode === "smoke") {
    await capture("original");
    await close();
    console.log("smoke complete");
  } else {
    await close();
    await press("重开留用版");
    await waitFor((v) => v.task || v.notice?.level === "error", 50000);
    const restored = await waitForJob(s);
    assert.equal(restored.task.tokens, 0);
    if (mode === "final") {
      await page.locator(".parameters summary").click();
      const nextRadius = i ? 24 : 22;
      await page
        .getByRole("slider", { name: "圆角", exact: true })
        .fill(String(nextRadius));
      await waitFor((v) => v.adjustments.radius === nextRadius);
      await press("保存为候选");
      await waitFor(
        (v) => v.task?.id !== restored.task.id || v.notice?.level === "error",
        40000,
      );
      const local = await waitForJob(s);
      assert.equal(local.steps.length, restored.steps.length + 1);
      result.parentTask = local.task.id;
    }
    const hostPage = await guest(s);
    const coords = await Promise.all(
      targets.map((sel) =>
        hostPage.locator(sel).evaluate((el) => {
          const b = el.getBoundingClientRect();
          return [
            (b.x + 0.45 * b.width) / innerWidth,
            (b.y + 0.5 * b.height) / innerHeight,
          ];
        }),
      ),
    );
    result.coordinates = coords;
    result.initial = await measure();
    if (mode !== "debug") record = await film(s, folder);
    let layer = await open();
    const parent = (await state()).board;
    assert.notEqual(result.originalKey, parent.key);
    result.parent = parent.key;
    console.log("parent", parent.version, coords);
    const draw = async (p, point, shape = false) => {
      const rect = await p.locator(".sheet").boundingBox();
      const x = rect.x + point[0] * rect.width,
        y = rect.y + point[1] * rect.height;
      await p.mouse.move(x, y);
      if (shape) {
        await p.mouse.down();
        await p.mouse.move(x + 55, y + 26, { steps: 6 });
        await p.mouse.up();
      } else await p.mouse.click(x, y);
    };
    const add = async (p, idx, shape, words) => {
      await draw(p, coords[idx], shape);
      const input = p.getByLabel("原位评论");
      await input.waitFor({ timeout: 6000 });
      assert.ok(await input.evaluate((el) => el === document.activeElement));
      await input.fill(words);
      if (p === layer) await capture("inline");
      else await p.screenshot({ path: folder + "/guest-inline.png" });
      await p.getByRole("button", { name: "发送评论", exact: true }).click();
    };
    let mine, other;
    if (mode === "resume") {
      [mine, other] = parent.posts.slice(-2);
      assert.ok(other.replies.length && mine.replies.length);
    } else {
      const start = parent.posts.length;
      if (start) {
        coords[0][0] -= i ? 0.025 : 0.085;
        coords[1][0] += i ? 0.035 : 0.075;
      }
      await press("框选标注");
      await add(
        layer,
        0,
        true,
        "把这里的字号调整为 18px，文字色改为 #18324a，其他样式保持。",
      );
      mine = (
        await board((r) => r.posts.length > start && r.posts.at(-1).shot)
      ).posts.at(-1);
      result.first = clean(mine);
      console.log("posted", mine.label, mine.pin.kind, !!mine.shot);
      await press("隐藏评论");
      await board((r) => r.hidden);
      await layer.locator(".pin").first().waitFor({ state: "hidden" });
      await press("显示评论");
      await board((r) => !r.hidden);
      await page
        .locator('[data-id="' + mine.id + '"] summary')
        .first()
        .click();
      await press("保存局部截图");
      const crop = await waitFor((v) => v.notice?.path?.endsWith(".jpg"));
      fs.copyFileSync(crop.notice.path, folder + "/detail.jpg");
      await press("暂停画面");
      await board((r) => r.paused);
      await capture("paused");
      await press("保存脱敏截图");
      const shot = await waitFor((v) => v.notice?.path?.endsWith(".png"));
      fs.copyFileSync(shot.notice.path, folder + "/still.png");
      await press("邀请协作");
      await press("定格并复制评审链接");
      await board((r) => r.sharing);
      const link = await s.app.evaluate(async ({ clipboard }) => {
        const url = await clipboard.readText();
        if (!url.startsWith("http://127.0.0.1:")) throw Error("邀请链接不可用");
        return url;
      });
      browser = await chromium.launch({ headless: true, channel: "chrome" });
      visitor = await browser.newPage({
        viewport: { width: 1220, height: 900 },
      });
      visitor.setDefaultTimeout(10000);
      await visitor.goto(link);
      await visitor.locator(".still").waitFor();
      await visitor.getByLabel("评审昵称").fill("设计同伴");
      await board((r) => r.members.some((m) => m.name === "设计同伴"));
      const ownerBox = await layer.locator(".sheet").boundingBox(),
        guestBox = await visitor.locator(".sheet").boundingBox();
      const cursor = async (p, box, point) =>
        p.mouse.move(
          box.x + box.width * point[0],
          box.y + box.height * point[1],
        );
      await cursor(layer, ownerBox, coords[0]);
      await cursor(visitor, guestBox, coords[1]);
      await layer.locator(".peer").first().waitFor({ timeout: 8000 });
      await visitor.locator(".peer").first().waitFor();
      const relative = async (p, box) => {
        const r = await p.locator(".peer").first().boundingBox();
        return [(r.x - box.x) / box.width, (r.y - box.y) / box.height];
      };
      result.cursors = [
        await relative(layer, ownerBox),
        await relative(visitor, guestBox),
      ];
      for (let k = 0; k < 2; k++)
        for (let j = 0; j < 2; j++)
          assert.ok(Math.abs(result.cursors[k][j] - coords[1 - k][j]) < 0.012);
      await capture("shared");
      await visitor.screenshot({ path: folder + "/visitor.png" });
      await visitor
        .getByRole("button", { name: "评论 " + mine.no, exact: true })
        .click();
      await visitor.getByLabel("原位回复").fill("同时把字重设为 600。");
      await visitor.getByRole("button", { name: "发送回复" }).click();
      await board(
        (r) => r.posts.find((p) => p.id === mine.id).replies.length > 0,
      );
      await visitor.getByRole("button", { name: "关闭评论框" }).click();
      await visitor.getByRole("button", { name: "箭头", exact: true }).click();
      await add(
        visitor,
        1,
        true,
        "只给这个段落设置 2px 字间距，不改变字号和行高。",
      );
      const two = await board((r) => r.posts.length === start + 2);
      other = two.posts.at(-1);
      console.log("visitor post", other.label, other.pin.kind);
      await page.getByLabel("回复评论 " + other.no).fill("保留原文。");
      await press("发送回复 " + other.no);
      await visitor.getByText("保留原文。", { exact: false }).first().waitFor();
      await visitor.reload();
      await visitor.locator(".still").waitFor();
      await visitor
        .getByRole("button", { name: "评论 " + other.no, exact: true })
        .waitFor();
      await sleep(650);
      assert.equal((await state()).board.members.length, 2);
      await visitor.screenshot({ path: folder + "/reply.png" });
      await press("导出走查报告");
      const exported = await waitFor((v) => v.notice?.path?.endsWith(".md"));
      fs.copyFileSync(exported.notice.path, folder + "/notes.md");
      await press("撤销邀请");
      await board((r) => !r.sharing);
      result.revoked = await visitor.evaluate(async () => {
        try {
          const r = await fetch("/room", {
            method: "POST",
            headers: {
              "x-ui-review": location.hash.slice(1),
              "content-type": "application/json",
            },
            body: JSON.stringify({
              name: "访客",
              id: crypto.randomUUID(),
              epoch: -1,
            }),
          });
          return !r.ok;
        } catch {
          return true;
        }
      });
      assert.ok(result.revoked);
      await browser.close();
      browser = undefined;
      await press("继续预览");
      await board((r) => !r.paused);
      await draw(layer, [0.023, 0.052]);
      await layer
        .getByLabel("原位评论")
        .fill("未选中 · 保留当前视觉基线，供后续讨论。");
      await layer.getByRole("button", { name: "发送评论" }).click();
      const extra = (
        await board((r) => r.posts.length === start + 3 && r.posts.at(-1)?.shot)
      ).posts.at(-1);
      result.omitted = extra.id;
      const card = page.locator('[data-id="' + extra.id + '"]');
      await card.getByRole("button", { name: "重新指认" }).click();
      await board((r) => r.move === extra.id);
      await draw(layer, [0.18, 0.85]);
      await board((r) => !r.move && r.posts.at(-1).revision > 1);
      await card.getByRole("button", { name: "解决" }).click();
      await board((r) => r.posts.at(-1).status === "已解决");
      await card.getByRole("button", { name: "重开" }).click();
      await board((r) => r.posts.at(-1).status === "待处理");
      await capture("relocated");
      await close();
      await press("原版");
      await waitFor((v) => v.current === "original");
      await open();
      const original = (await state()).board;
      assert.equal(original.key, result.originalKey);
      assert.ok(
        !original.posts.some((p) => p.id === mine.id || p.id === other.id),
      );
      await close();
      await page.locator(".deck [data-card]").first().click();
      await waitFor((v) => v.current !== "original");
      layer = await open();
      assert.equal((await state()).board.key, parent.key);
    }
    await press("定位评论 " + mine.no);
    await press("定位评论 " + other.no);
    await page.getByLabel("选择评论 " + mine.no, { exact: true }).click();
    await board((r) => r.selected.includes(mine.id));
    await page.getByLabel("选择评论 " + other.no, { exact: true }).click();
    const ready = await board((r) => r.selected.length === 2);
    result.selected = clean(
      ready.posts.filter((p) => ready.selected.includes(p.id)),
    );
    write(folder, "discussion.json", result);
    await capture("selected");
    if (mode !== "debug") {
      for (let attempt = 0; attempt < 3; attempt++) {
        const status = await waitFor(
          (v) => v.connection.phase !== "connecting",
          100000,
        );
        if (status.connection.phase === "online") break;
        if (attempt === 2) throw Error("Codex 未连接");
        await press("Codex 重连");
        await sleep(900);
      }
      const old = (await state()).task?.id;
      await press("交给 Codex 修改 · 2 条");
      await capture("brief");
      await press("确认生成候选");
      const task = await waitFor(
        (v) => v.task?.id !== old || v.notice?.level === "error",
        55000,
      );
      if (task.task?.id === old) throw Error(task.notice.message);
      const gen = await waitForJob(s, folder);
      preserve(folder, gen);
      assert.equal(gen.pendingNotes, 2);
      const manifest = JSON.parse(fs.readFileSync(gen.cards[0].manifest));
      assert.equal(manifest.feedback.rows.length, 2);
      assert.equal(manifest.feedback.parent, result.parent);
      assert.deepEqual(
        manifest.feedback.rows.map((r) => r.id),
        result.selected.map((r) => r.id),
      );
      if (result.omitted)
        assert.ok(!JSON.stringify(manifest).includes(result.omitted));
      const directory = path.dirname(gen.cards[0].manifest);
      fs.copyFileSync(directory + "/batch.json", folder + "/batch.json");
      await press("审查差异");
      await waitFor((v) => v.review?.stage === "prepared");
      assert.equal(
        await page.getByRole("button", { name: "逐条复查 · 2 条" }).count(),
        1,
      );
      await capture("pending");
      await press("抽卡");
      const saved = await measure();
      result.candidate = saved;
      assert.equal(saved[0][0], "18px");
      assert.equal(saved[0][2], "rgb(24, 50, 74)");
      assert.equal(saved[1][1], "2px");
      assert.equal(
        await (
          await guest(s)
        )
          .locator(targets[0])
          .evaluate((el) => getComputedStyle(el).fontWeight),
        "600",
      );
      await capture("candidate");
      await open();
      const batch = await board((r) => r.batch?.length === 2);
      assert.equal(batch.posts.filter((p) => p.status === "待复查").length, 2);
      await capture("check");
      for (const post of batch.posts.filter((p) =>
        batch.batch.includes(p.id),
      )) {
        await press("定位评论 " + post.no);
        await page
          .locator('[data-id="' + post.id + '"]')
          .getByRole("button", { name: "确认通过" })
          .click();
        await board(
          (r) => r.posts.find((p) => p.id === post.id)?.status === "已解决",
        );
      }
      await waitFor((v) => !v.pendingNotes);
      await capture("approved");
      await close();
      await press("原版");
      await waitFor((v) => v.current === "original");
      await page.locator(".deck [data-card]").first().click();
      await waitFor((v) => v.current === gen.current);
      const verified = await review(s, folder, host, true);
      const transaction = await commitUndo(
        s,
        host,
        folder,
        baseline,
        verified,
        async () => {
          const applied = await measure();
          assert.deepEqual(applied, saved);
          return applied;
        },
      );
      result.transaction = transaction.transaction;
    }
    result.complete = true;
    console.log("PASS", name);
  }
} catch (e) {
  console.log("status", (await state()).notice?.message);
  await capture("failure").catch(() => {});
  throw e;
} finally {
  try {
    await browser?.close();
    if (record) await record();
  } finally {
    await s.close();
    result.final = snapshot(host);
    write(folder, "result.json", result);
    assert.deepEqual(result.final, baseline);
  }
}
