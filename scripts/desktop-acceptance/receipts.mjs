import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { sleep, clean } from "./session.mjs";
import { guest } from "./native.mjs";
import { drag, testHost } from "./source-flow.mjs";
const sha = (content) => createHash("sha256").update(content).digest("hex");
const at = (file) =>
  fs.existsSync(file) ? sha(fs.readFileSync(file)) : "absent";
const git = (dir, ...args) =>
  execFileSync("/usr/bin/git", ["-C", dir, ...args], {
    encoding: "utf8",
  }).trimEnd();
export const write = (folder, file, data) =>
  fs.writeFileSync(path.join(folder, file), JSON.stringify(data, null, 2));
export function snapshot(host) {
  const files = git(host.dir, "ls-files", "--cached", "-z")
    .split("\0")
    .filter(Boolean);
  assert.ok(
    files.every(
      (name) =>
        !/(^|\/)(?:\.env|credentials\.json|tokens\.json|.*\.pem|.*\.key)/i.test(
          name,
        ),
    ),
  );
  const hashes = files.map((file) => [file, at(path.join(host.dir, file))]);
  return {
    clean: clean(host),
    head: git(host.dir, "rev-parse", "HEAD"),
    files: files.length,
    digest: sha(JSON.stringify(hashes)),
    entry: at(path.join(host.dir, host.file)),
    trees: git(host.dir, "worktree", "list", "--porcelain")
      .split("\n")
      .filter((row) => row.startsWith("worktree ")).length,
  };
}
export function preserve(folder, state) {
  const dir = path.join(
    path.dirname(state.cards[0].manifest),
    "../../",
    state.task.id,
    "A",
  );
  for (const [index, card] of state.cards.entries()) {
    const keep = path.join(folder, String.fromCharCode(65 + index));
    fs.mkdirSync(keep, { recursive: true });
    for (const file of [
      "codex.jsonl",
      "manifest.json",
      "run.json",
      "changes.json",
      "status.json",
      "failure.json",
      "selection.json",
      "tree.json",
      "validation.json",
      "preflight",
      "typecheck.json",
    ]) {
      const source = path.join(path.dirname(card.manifest), file);
      if (fs.existsSync(source))
        fs.cpSync(source, path.join(keep, file), { recursive: true });
    }
  }
  for (const file of ["log.jsonl", "status.json", "retry.json"]) {
    const source = path.join(dir, "..", file);
    if (fs.existsSync(source)) fs.copyFileSync(source, path.join(folder, file));
  }
}
export async function review(s, folder, host, negative = false) {
  const selected = await s.state();
  const card = selected.cards.find((c) => c.id === selected.current);
  assert.ok(card?.manifest);
  await s.button("审查差异").click();
  const { review } = await s.waitFor(
    (state) =>
      state.review?.stage === "prepared" || state.notice?.level === "error",
  );
  if (!review)
    throw Error((await s.state()).notice?.message || "未生成审查记录");
  assert.equal(review.stage, "prepared");
  const dir = path.join(path.dirname(card.manifest), "reviews", review.id);
  fs.copyFileSync(dir + "/source.diff", folder + "/source.diff");
  fs.copyFileSync(dir + "/plan.json", folder + "/plan.json");
  git(host.dir, "apply", "--check", path.resolve(folder, "source.diff"));
  assert.ok(review.files.length >= 2);
  await s.capture(folder + "/diff.png");
  await s.page.locator(".file-diff:last-child").scrollIntoViewIfNeeded();
  await s.capture(folder + "/diff-css.png");
  if (negative) {
    const url = (await guest(s)).url();
    const faults = [];
    const inject = async (page) => {
      try {
        await page.waitForURL(url, { timeout: 18000 });
        const lock = page.locator(testHost[host.id].lock);
        await lock.waitFor({ timeout: 16000 });
        // Only an explicit localized style fault on the real verification page.
        // No response, audit, CSS API or DOM function is replaced.
        const changed = await lock.evaluate((node) => {
          const before = getComputedStyle(node).color;
          node.style.setProperty("color", "rgb(182, 38, 38)", "important");
          return { before, broken: getComputedStyle(node).color };
        });
        faults.push(changed);
      } catch {
        /* Original and other pages are not fault targets. */
      }
    };
    const context = s.app.context();
    context.on("page", inject);
    await s.button("验证两种动效").click();
    const blocked = await s.waitFor(
      (state) =>
        state.review?.stage === "blocked" || state.review?.stage === "verified",
      130000,
    );
    context.off("page", inject);
    fs.cpSync(dir + "/verify", folder + "/negative", { recursive: true });
    write(folder, "negative.json", {
      faults,
      checks: blocked.review.checks,
      verdict: blocked.review.stage,
      error: blocked.review.error,
    });
    console.log(
      "negative",
      blocked.review.stage,
      faults.length,
      blocked.review.error,
    );
    assert.equal(blocked.review.stage, "blocked");
    assert.ok(faults.length > 0 && faults[0].before !== faults[0].broken);
    assert.ok(
      blocked.review.checks.some((row) =>
        row.issues.some((issue) => issue.includes("锁定部件")),
      ),
    );
    assert.equal(
      await s.page.getByRole("button", { name: /^确认写回/ }).count(),
      0,
    );
    assert.ok(clean(host));
    await s.page.locator(".check-list").scrollIntoViewIfNeeded();
    await s.capture(folder + "/blocked.png");
  }
  await s.button("验证两种动效").click();
  const accepted = await s.waitFor(
    (state) =>
      state.review?.stage === "verified" ||
      (!negative && state.review?.stage === "blocked"),
    135000,
  );
  if (accepted.review.stage !== "verified")
    throw Error(accepted.review.error || "verify failed");
  assert.equal(accepted.review.checks.length, 4);
  assert.ok(accepted.review.checks.every((row) => row.issues.length === 0));
  fs.cpSync(dir + "/verify", folder + "/verified", { recursive: true });
  for (const file of ["verdict.json", "typecheck.json"])
    if (fs.existsSync(dir + "/" + file))
      fs.copyFileSync(dir + "/" + file, folder + "/" + file);
  await s.page.locator(".check-list").scrollIntoViewIfNeeded();
  await s.capture(folder + "/verified.png");
  return accepted.review;
}
export async function undo(s, host, folder) {
  const current = await s.state();
  if (current.active && current.history.some((row) => row.canUndo)) {
    await s.page
      .locator(".statusbar")
      .getByRole("button", { name: "撤销写回" })
      .click();
    await s.waitFor(
      (state) =>
        state.url !== current.url &&
        state.server === "ready" &&
        state.history[0]?.type === "undo" &&
        !state.history.some((row) => row.canUndo),
      100000,
    );
    await sleep(700);
    const page = await guest(s);
    await page.locator(testHost[host.id].target).waitFor();
    assert.equal(await page.locator("[data-uil-scope]").count(), 0);
    await s.capture(folder + "/restored.png");
  }
}
export async function commitUndo(
  s,
  host,
  folder,
  baseline,
  review,
  checkApplied,
) {
  const report = { baseline, review: review.id };
  let transaction;
  const hashFiles = () =>
    review.files.map((file) => ({
      path: file.path,
      before: file.before,
      expected: file.after,
      actual: at(path.join(host.dir, file.path)),
    }));
  try {
    const old = (await s.state()).url;
    await s.page.getByRole("button", { name: /^确认写回/ }).click();
    const written = await s.waitFor(
      (state) =>
        (state.url !== old &&
          state.server === "ready" &&
          state.history.some((item) => item.canUndo)) ||
        state.notice?.level === "error",
      100000,
    );
    if (written.notice?.level === "error") throw Error(written.notice.message);
    transaction = written.history.find((item) => item.canUndo).id;
    report.transaction = transaction;
    await sleep(800);
    const page = await guest(s);
    await page.locator("[data-uil-scope]").first().waitFor();
    report.written = hashFiles();
    assert.ok(report.written.every((entry) => entry.actual === entry.expected));
    assert.ok(!clean(host));
    assert.equal(git(host.dir, "diff", "--cached", "--name-only"), "");
    await s.capture(folder + "/applied.png");
    if (checkApplied) report.appliedStyle = await checkApplied();
    report.live = await drag(s, host.id);
    await s.capture(folder + "/applied-drag.png");
    console.log("real write", transaction, report.live);
  } finally {
    await undo(s, host, folder);
    report.restored = hashFiles();
    report.final = snapshot(host);
    if (transaction) {
      const root = path.join(
        "workbench/.local/desktop-transactions",
        sha(host.dir).slice(0, 16),
        transaction,
      );
      for (const file of ["written.json", "restored.json", "transaction.json"])
        if (fs.existsSync(path.join(root, file)))
          fs.copyFileSync(path.join(root, file), path.join(folder, file));
    }
    write(folder, "hashes.json", report);
    assert.deepEqual(report.final, baseline);
    assert.ok(report.restored.every((entry) => entry.actual === entry.before));
  }
  return report;
}
