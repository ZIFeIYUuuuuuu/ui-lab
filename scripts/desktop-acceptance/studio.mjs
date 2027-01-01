import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { session, hosts, sleep } from "./session.mjs";
import { guest, pick, measureLayout, point } from "./native.mjs";
import { snapshot, write, preserve, review, commitUndo } from "./receipts.mjs";
import { waitForJob, drag, testHost, rubber } from "./source-flow.mjs";
import { film } from "./movie.mjs";
const i = Number(process.argv[2]),
  mode = process.argv[3],
  profile = "studio" + i;
const host = hosts[i],
  name = host.id,
  config = testHost[name],
  root =
    "reports/studio-2026-12-27/" +
    name.replaceAll(" ", "-") +
    "-" +
    mode +
    "-" +
    Date.now();
const folder = (k) => {
  fs.mkdirSync(root + "/" + k, { recursive: true });
  return root + "/" + k;
};
folder("evidence");
console.log(root);
const baseline = snapshot(host);
assert.ok(baseline.clean && baseline.trees === 1);
const s = await session(profile),
  { page, state, button, waitFor } = s;
const report = { name, mode, baseline, errors: s.errors };
const press = (label) => button(label).click(),
  capture = async (key) => {
    await sleep(270);
    await s.capture(root + "/" + key + ".png");
  };
const wait = async (test, timeout = 65000) => {
  const r = await waitFor(
    (v) => test(v) || v.notice?.level === "error",
    timeout,
  );
  if (r.notice?.level === "error") throw Error(r.notice.message);
  return r;
};
const studio = async () => {
  if (!(await page.locator(".studio-pane").count()))
    await page.locator(".studio-open").click();
  await page.locator(".studio-pane").waitFor();
};
const section = async (key) => {
  await studio();
  await page
    .locator(".studio-nav")
    .getByRole("button", { name: key, exact: true })
    .click();
};
const group = async () => {
  await pick(s, config.target + " button:nth-child(2)", 0.38, 0.44);
  if (await page.locator(".studio-pane").count())
    await press("选择所在分组 · " + config.selector);
  else await page.locator(".selection .text-action").first().click();
  await wait((v) => v.target?.selector === config.selector);
};
const run = async (action, key) => {
  const id = (await state()).task?.id;
  await action();
  await wait((v) => v.task && v.task.id !== id);
  const current = await waitForJob(s, folder(key));
  preserve(folder(key), current);
  await sleep(500);
  return current;
};
const version = (v) => v.cards.find((c) => c.id === v.current)?.versionId;
const reopen = async (id) => {
  await page.locator(".sidebar .tree-link").click();
  await page.locator('[data-version="' + id + '"]').click();
  const back = await run(() => press("打开此版"), "reopen");
  assert.equal(version(back), id);
  assert.equal(back.task.tokens, 0);
};
const media = async (action) => {
  const old = (await state()).studio.clip;
  await action();
  const data = (
    await wait(
      (v) => v.studio.clip && v.studio.clip !== old && !v.studio.busy,
      97000,
    )
  ).studio;
  await page.locator(".clip-stage img").waitFor();
  const clip = data.clips.find((c) => c.id === data.clip);
  console.log(clip.kind, clip.frames.length, clip.palette, clip.trace?.ticks);
  return clip;
};
const upload = async (file) =>
  media(() =>
    page.getByLabel("导入视频或图片").setInputFiles(path.resolve(file)),
  );
const site = async (route) => {
  const input = page.getByLabel("参考网址");
  if (!(await input.isVisible()))
    await page.locator(".file-input summary").click();
  await input.fill(route);
  return media(() => press("采集网页"));
};
let stop;
try {
  await s.resize(1440, 900);
  report.packaged = await s.app.evaluate(({ app }) => app.isPackaged);
  await s.mount(name);
  const p = await guest(s);
  await p.locator(config.target).waitFor();
  const alternate = i
    ? "/privacy-policy"
    : await p
        .locator(".knowledge-row h2 a")
        .first()
        .evaluate((el) => el.pathname + el.hash);
  report.alternate = alternate;
  if (mode === "measure" || mode === "gesture") {
    const active = (await state()).versions.find(
      (v) => v.engine === "study" && v.available,
    );
    if (mode === "gesture") {
      assert.ok(active);
      await reopen(active.id);
      report.source = active.id;
    }
    stop = await film(s, root);
    if (mode !== "gesture") await group();
    await section("逐帧");
    await capture("start");
    await press("录制操作");
    await wait((v) => v.recording);
    await sleep(480);
    if (mode === "gesture") {
      report.direct = await drag(s, name, 1, 2, folder("evidence"));
      await sleep(180);
      report.reverse = await drag(s, name, 2, 1, folder("evidence"));
    } else {
      for (const n of [1, 0, 1, 0]) {
        const pt = await point(
          s,
          config.target + " button:nth-child(" + (n + 1) + ")",
        );
        await p.mouse.click(pt.x, pt.y);
        await sleep(n ? 125 : 320);
      }
    }
    await sleep(300);
    const clip = await media(() => press("结束采样"));
    report.recording = clip;
    assert.ok(
      clip.frames.length > 2 &&
        clip.trace.ticks > 4 &&
        clip.trace.events.some((e) => e.kind === "pointerup"),
    );
    assert.ok(clip.frames.some((f) => f.change > 0));
    await press("下一帧");
    await press("上一帧");
    await press("1×");
    await press("播放片段");
    await sleep(510);
    await press("暂停回放");
    await page
      .getByLabel("定位参考帧")
      .fill(
        String(
          clip.frames.reduce(
            (m, v, j) => (v.change > clip.frames[m].change ? j : m),
            0,
          ),
        ),
      );
    await page
      .getByLabel("帧批注")
      .fill("核对连续切换后，选中项和下方内容是否同步。");
    await press("标记此帧");
    report.marked = (
      await wait(
        (v) => v.studio.clips.find((c) => c.id === clip.id)?.notes.length === 1,
      )
    ).studio.clips.find((c) => c.id === clip.id).notes;
    await capture("timeline");
    if (mode === "gesture") {
      const trace = clip.trace.pointer;
      assert.ok(trace.filter((e) => e.step === "move").length > 2);
      const downs = trace.filter((e) => e.step === "down"),
        ups = trace.filter((e) => e.step === "up");
      assert.equal(downs.length, 2);
      assert.equal(ups.length, 2);
      assert.ok(ups[0].x > downs[0].x && ups[1].x < downs[1].x);
      await page
        .getByRole("img", { name: "指针移动轨迹" })
        .scrollIntoViewIfNeeded();
      await capture("trajectory");
    }
    report.layout = await measureLayout(s);
    await section("参考");
    const picture = await media(() => press("截取当前页"));
    assert.equal(picture.kind, "截图");
    const png = root + "/evidence/page.png";
    await s.capture(png);
    report.image = await upload(png);
    assert.equal(report.image.frames.length, 1);
    await capture("image");
    report.site = await site(alternate);
    assert.equal(report.site.kind, "网页");
    assert.ok(report.site.palette.length > 2);
    await capture("web-ready");
    await capture("site");
    const file = path.join(path.dirname(clip.source), "preview.mp4");
    report.video = await upload(file);
    assert.ok(
      report.video.frames.length > 1 &&
        report.video.frames.some((f) => f.change > 0),
    );
    await capture("video");
    await page.getByLabel("参考素材").selectOption(clip.id);
    await wait((v) => v.studio.clip === clip.id);
    await section("逐帧");
    await capture("marked");
  } else if (mode === "create" || mode === "recreate" || mode === "optimize") {
    await group();
    await section("参考");
    for (let k = 0; k < 3; k++) {
      const v = await waitFor(
        (s) => s.connection.phase !== "connecting",
        90000,
      );
      if (v.connection.phase === "online") break;
      if (k === 2) throw Error("Codex 未能连接");
      await press("Codex 重连");
      await sleep(800);
    }
    const data = (await state()).studio;
    const clip = data.clips.find((c) => c.kind === "录制" && c.notes.length);
    assert.ok(clip);
    await page.getByLabel("参考素材").selectOption(clip.id);
    await wait((v) => v.studio.clip === clip.id);
    const task =
      mode === "create" ? "补动效" : mode === "optimize" ? "优化" : "复刻";
    await press(task);
    const intent =
      (mode === "create"
        ? ""
        : mode === "recreate"
          ? "复现选段里用户拖选后直接切换的动作，静止时保持清晰。"
          : "优化参考中的连续切换，拖动期间反馈可被反向打断，减小位移。") +
      "给现有分段控件做真正的弹性拖选。松手切换到指针所在项，直接调用原有状态回调一次，拖后不需要确认。原本点击、键盘 Enter 和禁用状态都保留。减弱动态保留高对比静态胶囊。保留容器高度和间距，文字黑白对比清楚。";
    await page.getByLabel("参考意图").fill(intent);
    const prior = clip.insight?.thread;
    await page
      .locator(".studio-pane .soft")
      .filter({ hasText: /分析/ })
      .click();
    const result = (
      await wait(
        (v) =>
          v.studio.clips.find((c) => c.id === clip.id)?.insight?.thread !==
            prior &&
          !!v.studio.clips.find((c) => c.id === clip.id)?.insight &&
          !v.studio.busy,
        205000,
      )
    ).studio;
    report.insight = result.clips.find((c) => c.id === clip.id).insight;
    assert.ok(report.insight.tokens > 0 && report.insight.rules.length);
    console.log(
      "insight",
      report.insight.refs,
      report.insight.rules,
      report.insight.tokens,
    );
    await page.getByLabel("匹配组件").selectOption(rubber);
    await button("生成参考候选").scrollIntoViewIfNeeded();
    await capture("analysis");
    const made = await run(() => press("生成参考候选"), "codex");
    report.clip = clip.id;
    report.experiences = JSON.parse(
      fs.readFileSync(made.cards[0].manifest, "utf8"),
    ).experience;
    if (mode !== "create")
      assert.deepEqual(
        report.experiences,
        made.studio.feedback
          .filter((v) => v.enabled)
          .slice(-12)
          .map((v) => v.id),
      );
    assert.ok(made.task.tokens > 0);
    report.generated = version(made);
    report.tokens = made.task.tokens;
    report.drag = await drag(s, name, 1, 2, folder("evidence"));
    await capture("interactive");
    await page.locator(".clip-stage").scrollIntoViewIfNeeded();
    await capture("compare");
  } else if (["system", "block", "verify", "decide"].includes(mode)) {
    const prior = (await state()).versions.find(
      (v) => v.engine === "study" && v.available,
    );
    assert.ok(prior, "需要真实 Codex 参考版");
    report.parent = prior.id;
    const measured = async () =>
      (await guest(s)).evaluate(() => {
        const css = getComputedStyle(document.documentElement),
          body = getComputedStyle(document.body);
        return {
          brand: css.getPropertyValue("--uil-brand").trim(),
          radius: css.getPropertyValue("--uil-radius").trim(),
          font: body.fontFamily,
          width: innerWidth,
          path: location.pathname + location.hash,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
    const docs = [
      "Design.md",
      "Rules.md",
      ".agents/skills/ui-lab-design/SKILL.md",
    ];
    const readPolicy = () =>
      docs.map((f) =>
        fs.existsSync(path.join(host.dir, f))
          ? fs.readFileSync(path.join(host.dir, f), "utf8")
          : null,
      );
    const policyBefore = readPolicy();
    if (mode === "verify") {
      const system = (await state()).versions.findLast(
        (v) => v.engine === "theme" && v.parent === prior.id,
      );
      assert.ok(system);
      await reopen(system.id);
      report.applied = await measured();
      report.theme = system.id;
      assert.equal(report.applied.radius, "13px");
      report.drag = await drag(s, name, 1, 2, folder("evidence"));
      await capture("recovered");
      await section("偏好");
      await capture("experience");
      const data = (await state()).studio;
      assert.ok(
        data.themes.some((t) => t.radius === 13) &&
          data.clips.some((c) => c.notes.length) &&
          data.feedback.some((v) => v.version === prior.id && v.enabled),
      );
      report.portfolio = {
        themes: data.themes,
        feedback: data.feedback,
        clips: data.clips.map((c) => [c.id, c.kind, c.notes.length]),
      };
      await section("主题");
      await capture("archive");
      const draft = data.draft;
      assert.ok(draft);
      const fsdocs = fs.readFileSync(path.join(draft, "Design.md"), "utf8");
      const enabled = data.feedback.find(
        (f) => f.enabled && f.version === prior.id,
      );
      assert.ok(fsdocs.includes(enabled.reason));
      const old = await page.locator(".themes").innerText();
      await press("再抽三套");
      await page.locator(".themes button").nth(1).click();
      assert.notEqual(old, await page.locator(".themes").innerText());
      await press("预览主题");
      const start = await wait((v) => !!v.studio.preview);
      await capture("deck");
      report.sampleTheme = start.studio.previewTheme;
      const slot = (await s.geometry()).views.at(-1).id;
      await page.locator("summary").filter({ hasText: "间距与形态" }).click();
      await page.getByLabel("圆角", { exact: true }).fill("19");
      await wait((v) => v.studio.previewTheme?.radius === 19);
      report.changed = await measured();
      assert.equal(report.changed.radius, "19px");
      assert.equal((await s.geometry()).views.at(-1).id, slot);
      await capture("live");
      await press("返回底版");
      await wait((v) => !v.studio.preview);
      assert.equal((await measured()).brand, report.applied.brand);
      assert.equal((await measured()).radius, report.applied.radius);
      await section("偏好");
      const opinion = page
        .locator(".opinion")
        .filter({ hasText: enabled.label })
        .filter({ has: page.getByRole("button", { name: "参与推荐" }) })
        .first();
      await opinion.getByRole("button", { name: "参与推荐" }).click();
      await wait(
        (v) => !v.studio.feedback.find((f) => f.id === enabled.id).enabled,
      );
      try {
        assert.ok(
          !fs
            .readFileSync(path.join(draft, "Design.md"), "utf8")
            .includes(enabled.reason),
        );
      } finally {
        await page
          .locator(".opinion")
          .filter({ hasText: enabled.label })
          .first()
          .getByRole("button", { name: "已停用" })
          .click();
        await wait(
          (v) => v.studio.feedback.find((f) => f.id === enabled.id).enabled,
        );
      }
      assert.ok(
        fs
          .readFileSync(path.join(draft, "Design.md"), "utf8")
          .includes(enabled.reason),
      );
      report.draftRefresh = true;
      await press("离开设计台");
      await press("组件");
      await page.getByLabel("搜索组件").fill(rubber);
      const linked = page.locator(
        '[data-reference="' + rubber + '"] .studio-reason',
      );
      await linked.waitFor();
      report.linked = await linked.innerText();
      await capture("library");
      await press("抽卡");
      if (!(await page.getByLabel("搜索设计方法").isVisible()))
        await page
          .locator(".coach > details > summary")
          .filter({ hasText: "设计方法" })
          .click();
      const appliedMethod = enabled.rules.find((id) => id.startsWith("term/"));
      assert.ok(appliedMethod);
      await page.getByLabel("搜索设计方法").fill(appliedMethod.slice(5));
      await page.locator(".method details summary").first().click();
      await page.locator(".method .studio-reason").first().waitFor();
      await capture("rule");
      report.method = appliedMethod;
      await s.resize(1280, 800);
      await section("参考");
      report.geometry = await measureLayout(s);
      await capture("compact");
      await s.resize(1920, 1080);
      await section("主题");
      report.wide = await measureLayout(s);
      await capture("wide");
    } else {
      await reopen(prior.id, "reopen");
      if (mode === "block") {
        await pick(s, config.lock, 0.32, 0.44);
        await press("锁定部件");
        await wait((v) => v.locks.length === 1);
        await group();
        await section("主题");
        await press("石墨蓝");
        await press("生成项目规范");
        const old = (await state()).task?.id;
        await press("生成主题与规范候选");
        await wait((v) => v.task?.id !== old);
        const denied = await waitFor(
          (v) => v.task.status !== "running",
          120000,
        );
        report.reason = denied.cards[0].reason;
        console.log("blocked?", report.reason);
        assert.equal(denied.cards[0].stage, "blocked");
        assert.match(report.reason, /锁定部件/);
        report.failure = denied.studio.feedback.find(
          (f) => f.run === denied.cards[0].id,
        );
        assert.ok(report.failure?.auto && !report.failure.enabled);
        await section("偏好");
        await capture("blocked");
        assert.equal(
          await page.getByRole("button", { name: /^确认写回/ }).count(),
          0,
        );
      } else {
        stop = await film(s, root);
        await section("偏好");
        await page.getByLabel("评价版本").selectOption(prior.id);
        const reason =
          "验收 · " + name + " 分段选择在松手时直接切换，保留点击和键盘操作。";
        const previous = (await state()).studio.feedback.find(
          (v) => v.version === prior.id && v.reason === reason,
        );
        if (!previous) {
          await press("采纳");
          await page
            .getByLabel("选择理由")
            .fill("验收 · " + name + " 拖选松手后直接更新");
          await press("记录理由");
          const v = await wait((s) =>
            s.studio.feedback.some((f) => f.version === prior.id),
          );
          const row = v.studio.feedback.at(-1);
          await page.getByLabel("编辑经验").first().fill(reason);
          await press("保存修改");
          await wait((s) => s.studio.feedback.some((f) => f.reason === reason));
          await press("参与推荐");
          await wait(
            (s) => !s.studio.feedback.find((f) => f.id === row.id).enabled,
          );
          await page
            .locator(".opinion")
            .first()
            .getByRole("button", { name: "已停用" })
            .click();
          await wait(
            (s) => s.studio.feedback.find((f) => f.id === row.id).enabled,
          );
          await press("放弃");
          await page
            .getByLabel("选择理由")
            .fill("本次先检查其他配色，不采用此版原色");
          await press("记录理由");
          await wait((s) => s.studio.feedback.at(-1)?.kind === "放弃");
          await capture("reject");
          await page.getByLabel("删除这条经验").first().click();
          await wait((s) => s.studio.feedback.at(-1)?.id === row.id);
        }
        report.feedback = (await state()).studio.feedback;
        await page.locator(".opinion details summary").first().click();
        await capture("preferences");
        await section("主题");
        await press("石墨蓝");
        const themeName = name + " · 书墨";
        await page.getByLabel("主题名称").fill(themeName);
        await page.locator("summary").filter({ hasText: "间距与形态" }).click();
        await page.getByLabel("圆角", { exact: true }).fill("13");
        await press("保存主题");
        await wait((v) =>
          v.studio.themes.some((t) => t.name === themeName && t.radius === 13),
        );
        await press("复制完整 CSS");
        await wait((v) => v.notice?.message.includes("CSS 已复制"));
        await page.getByLabel("主题预览路由").fill(host.route);
        await press("预览主题");
        await wait((v) => v.studio.preview === host.route);
        report.main = await measured();
        assert.equal(report.main.radius, "13px");
        await capture("theme");
        await page.getByLabel("主题预览路由").fill(alternate);
        await press("预览主题");
        await wait((v) => v.studio.preview === alternate);
        await sleep(800);
        report.second = await measured();
        assert.equal(report.second.brand, report.main.brand);
        assert.equal(report.second.path, alternate);
        assert.equal(report.second.overflow, 0);
        await capture("secondary");
        report.geometry = await measureLayout(s);
        await press("返回底版");
        await wait((v) => !v.studio.preview);
        assert.equal((await measured()).brand, "");
        await press("生成项目规范");
        await wait((v) => v.studio.documents?.["Design.md"]?.includes(reason));
        await press("导出规范包");
        const data = (await wait((v) => !!v.studio.lastExport)).studio;
        report.export = data.lastExport;
        for (const file of [...docs, "ui-lab.theme.css"]) {
          const text = fs.readFileSync(
            path.join(data.lastExport, file),
            "utf8",
          );
          assert.equal(text, data.documents[file]);
          await press(path.basename(file));
          await capture("export-" + path.basename(file).split(".")[0]);
        }
        const candidate = await run(() => press("生成主题与规范候选"), "theme");
        report.theme = version(candidate);
        assert.equal(candidate.task.tokens, 0);
        assert.equal(
          candidate.versions.find((v) => v.id === report.theme).parent,
          prior.id,
        );
        report.applied = await measured();
        assert.equal(report.applied.brand, report.main.brand);
        await capture("candidate");
        await press("留用");
        await wait((v) => v.current === v.kept);
        const result = await review(s, folder("receipt"), host, false);
        report.checks = result.checks;
        assert.ok(
          docs.every((f) => result.files.some((file) => file.path === f)),
        );
        const tx = await commitUndo(
          s,
          host,
          folder("receipt"),
          baseline,
          result,
          async () => {
            const actual = readPolicy();
            assert.ok(actual.every((v) => v.includes("UI-LAB-SYSTEM BEGIN")));
            assert.ok(actual[0].includes(reason));
            assert.ok(actual[2].startsWith("---\nname: ui-lab-design"));
            const applied = await measured();
            assert.equal(applied.brand, report.main.brand);
            const live = await guest(s);
            const home = live.url();
            await live.goto(new URL(alternate, home).href);
            await sleep(1250);
            report.secondApplied = await measured();
            assert.equal(report.secondApplied.brand, report.main.brand);
            assert.equal(report.secondApplied.path, alternate);
            assert.equal(report.secondApplied.overflow, 0);
            await capture("verified-second");
            await live.goto(home);
            await live.locator(config.target).waitFor();
            await sleep(650);
            return applied;
          },
        );
        report.transaction = tx.transaction;
        report.drag = tx.live;
        assert.deepEqual(readPolicy(), policyBefore);
        assert.equal((await measured()).brand, "");
      }
    }
  } else {
    throw Error("未知验收项");
  }
  assert.deepEqual(s.errors, []);
  report.ok = true;
} catch (e) {
  console.log("failure", (await state()).notice);
  await capture("failure").catch(() => {});
  throw e;
} finally {
  try {
    if (stop) await stop();
  } finally {
    await s.close();
    report.final = snapshot(host);
    write(root, "report.json", report);
    assert.deepEqual(report.final, baseline);
  }
}
