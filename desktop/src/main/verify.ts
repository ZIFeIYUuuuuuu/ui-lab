import path from "node:path";
import fs from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { setTimeout as wait } from "node:timers/promises";
import { summary, type HostView } from "./host-view";
import { sandbox } from "./preview-server";
import { checkFor } from "./quick-deck";
import type { DrawOptions } from "./brief";
import type { Mode, AuditSummary } from "../shared/contracts";
import { mkdir, processEnvironment, temporary, writeJson } from "./paths";
import { byIdScope } from "./scope";
import { dependencies } from "./projects";

export async function typeCheckCandidate(
  dir: string,
  file: string,
  folder: string,
) {
  if (!file.endsWith(".tsx") && !file.endsWith(".ts")) return;
  const bin = path.join(dependencies(dir), "typescript/bin/tsc");
  if (!fs.existsSync(bin) || !fs.existsSync(path.join(dir, "tsconfig.json")))
    throw Error("TS 宿主缺少本地类型检查环境");
  const node = process.env.UI_LAB_NODE || process.execPath;
  const env = {
    ...processEnvironment(),
    HOME: mkdir(path.join(temporary, "server-home")),
    ...(node === process.execPath ? { ELECTRON_RUN_AS_NODE: "1" } : {}),
  };
  try {
    await promisify(execFile)(
      "/usr/bin/sandbox-exec",
      [
        "-p",
        sandbox(dir, 1),
        node,
        bin,
        "--noEmit",
        "--incremental",
        "false",
        "--pretty",
        "false",
      ],
      { cwd: dir, timeout: 90000, env, maxBuffer: 4 * 1024 * 1024 },
    );
    writeJson(path.join(folder, "typecheck.json"), { file, result: "passed" });
  } catch (error) {
    const text =
      typeof error === "object" && error && "stdout" in error
        ? String(error.stdout)
        : "";
    const codes = [...new Set(text.match(/TS\d{3,6}/g) ?? [])];
    writeJson(path.join(folder, "typecheck.json"), {
      result: "failed",
      file,
      codes,
    });
    throw Error("TypeScript 检查失败 " + codes.join("、"));
  }
}
export async function captureLocks(view: HostView, opts: DrawOptions) {
  const input = checkFor(opts.target, opts.locks, opts.properties);
  if (opts.rangeSelectors?.length)
    input.parts = [...new Set([...input.parts, ...opts.rangeSelectors])];
  const table: NonNullable<DrawOptions["parentLocks"]> = {};
  for (const width of [1440, 1280]) {
    view.setBounds(
      { x: 0, y: 0, width, height: width === 1440 ? 900 : 800 },
      width,
    );
    await view.waitForTarget(opts.selector);
    for (const mode of ["no-preference", "reduce"] as const) {
      await view.media(mode);
      await view.settle();
      await wait(270);
      const snapshot = await view.measure(input);
      if (
        snapshot.viewport.width !== width ||
        snapshot.motion !== mode ||
        Object.values(snapshot.locked).some((value) => !value)
      )
        throw Error("无法核对当前版锁定部件");
      table[width + "/" + mode] = snapshot.locked;
    }
  }
  return table;
}
export async function inspectPair(
  base: HostView,
  variant: HostView,
  opts: DrawOptions,
  folder: string,
  restore: Mode,
  full: boolean,
  revision: string,
) {
  const checks: AuditSummary[] = [];
  const input = checkFor(opts.target, opts.locks, opts.properties);
  if (opts.rangeSelectors?.length)
    input.parts = [...new Set([...input.parts, ...opts.rangeSelectors])];
  const viewports = full
    ? [
        { width: 1440, height: 900 },
        { width: 1280, height: 800 },
      ]
    : [{ width: 1440, height: 900 }];
  const rows = [];
  mkdir(folder);
  try {
    for (const { width, height } of viewports) {
      for (const view of [base, variant])
        view.setBounds({ x: 0, y: 0, width, height }, width);
      await Promise.all([base.settle(), variant.settle()]);
      await Promise.all([
        base.waitForTarget(opts.selector),
        variant.waitForTarget(opts.selector),
      ]);
      for (const mode of ["no-preference", "reduce"] as const) {
        await Promise.all([base.media(mode), variant.media(mode)]);
        await Promise.all([base.settle(), variant.settle()]);
        await wait(270);
        const [before, after] = await Promise.all([
          base.measure(input),
          variant.measure(input),
        ]);
        const locks = opts.parentLocks?.[width + "/" + mode];
        if (locks) Object.assign(before.locked, locks);
        const result = await variant.compare(before, after);
        if (
          !before.visible ||
          !after.visible ||
          before.motion !== mode ||
          after.motion !== mode ||
          before.viewport.width !== width ||
          after.viewport.width !== width
        )
          result.issues.push("目标或媒体偏好未就绪");
        const mark = await variant.measure({
          selector: '[data-uil-scope="' + byIdScope(opts) + '"]',
          locks: [],
          protectedTargets: [],
          parts: [],
        });
        if (
          after.scope !== byIdScope(opts) ||
          after.matches !== 1 ||
          !mark.visible ||
          mark.matches !== 1 ||
          mark.styleRevision !== revision
        )
          result.issues.push("目标源码未生效");
        const previousChecks = [];
        const prior = new Map(opts.steps?.map((step) => [step.scope, step]));
        prior.delete(byIdScope(opts));
        for (const step of prior.values()) {
          const previous = await variant.measure({
            selector: '[data-uil-scope="' + step.scope + '"]',
            locks: [],
            protectedTargets: [],
            parts: [],
          });
          if (
            !previous.visible ||
            previous.matches !== 1 ||
            previous.styleRevision !== step.revision
          )
            result.issues.push("前序设计未生效 · " + step.name);
          const check = {
            selector: step.selector,
            locks: [],
            protectedTargets: [],
            parts: [],
          };
          const original = await base.measure(check);
          const current = await variant.measure(check);
          if (current.scope !== step.scope || current.matches !== 1)
            result.issues.push("前序定位变化 · " + step.name);
          const audit = await variant.compare(original, current);
          previousChecks.push({
            selector: step.selector,
            scope: step.scope,
            revision: previous.styleRevision,
            expected: step.revision,
            issues: audit.issues,
          });
          result.issues.push(
            ...audit.issues.map((issue) => step.name + " · " + issue),
          );
        }
        const entry = { ...summary(after, result.issues), width, height };
        checks.push(entry);
        const image = width + "-" + mode + ".png";
        fs.writeFileSync(path.join(folder, image), await variant.screenshot());
        rows.push({
          width,
          height,
          mode,
          image,
          previousChecks,
          styleRevision: mark.styleRevision,
          before,
          after,
          ...result,
        });
        writeJson(path.join(folder, "audit.json"), {
          results: rows,
          ok: checks.every((check) => !check.issues.length),
        });
      }
    }
  } finally {
    await Promise.all([base.media(restore), variant.media(restore)]).catch(
      () => {},
    );
  }
  return checks;
}
