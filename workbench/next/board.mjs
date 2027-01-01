import { drawFilter, previousVersions } from "./fingerprint.mjs";
import fs from "node:fs";
import { describeMotion } from "./interactions.mjs";
import { quickDeck } from "./quick.mjs";
import { motions } from "./motion-source.mjs";
import { verify } from "./verify.mjs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  compose,
  combine,
  draft,
  targetOf,
  output,
  mapLicense,
} from "./composition.mjs";
import { localOptions, matchesFor } from "./library.mjs";
import { generate, buildBrief, declarations, rulesFor } from "./creative.mjs";
import { reference } from "../server/component-catalog.mjs";
import {
  read,
  atomic,
  revision,
  snapshot,
  publish,
  replaceHost,
  locations,
  describe,
  storage,
} from "./host.mjs";

const jobs = (globalThis[Symbol.for("ui-lab.next-boards")] ??= new Map());
const people = (globalThis[Symbol.for("ui-lab.next-visitors")] ??= new Map());
const review = (globalThis[Symbol.for("ui-lab.next-review")] ??= new Map());
const cachedPresence = new Map();
const lookFile = path.join(storage, "saved-looks.json");
const looks = () => (fs.existsSync(lookFile) ? JSON.parse(read(lookFile)) : []);
const file = (p) => path.join(storage, p.id + ".state.json");
const iso = () => new Date().toISOString();
const dir = (id) => path.resolve("reports/workbench-runs", id);
const makeRun = () => {
  const id = randomUUID();
  fs.mkdirSync(dir(id), { recursive: true });
  return id;
};
function log(id, name, data) {
  atomic(
    path.join(dir(id), name),
    typeof data === "string" ? data : JSON.stringify(data, null, 2),
  );
}
function ok(check, reason) {
  if (!check) throw Error(reason);
}
function plain(text, n = 800) {
  ok(
    typeof text === "string" && text.trim() && text.length <= n,
    "请输入有效文字",
  );
  return text.trim();
}
function load(p) {
  fs.mkdirSync(storage, { recursive: true });
  const s = fs.existsSync(file(p))
    ? JSON.parse(read(file(p)))
    : { sets: [], history: [] };
  s.board ??= {
    versions: [],
    comments: [],
    favorites: [],
    decisions: [],
    base: "original",
  };
  s.board.archived ??= [];
  return s;
}
function save(p, s) {
  atomic(file(p), JSON.stringify(s, null, 2));
}
function check(p, s) {
  const rev = revision(p);
  ok(
    rev === (s.applied?.hash || p.revision),
    "源文件已被修改，请重新接入该项目",
  );
  return rev;
}
function version(s, id) {
  if (id === "original")
    return { id, name: "原版", rules: [], refs: [], knowledge: [] };
  const v = s.board.versions.find((v) => v.id === id);
  ok(v, "未找到目标版本");
  return v;
}
function legacy(s, id) {
  return s.sets.flatMap((x) => x.designs).find((v) => v.id === id);
}
function present(p, s, id) {
  const old = legacy(s, id);
  if (old) return [{ selector: old.selector, route: old.route, css: old.css }];
  const v = version(s, id);
  if (id === "original") return [];
  ok(v.route === p.pathname, "此版本属于另一页面");
  return output(v, p.pathname);
}
function summary(p, s) {
  const { versions, ...rest } = s.board;
  return {
    project: describe(p),
    looks: looks(),
    ...rest,
    applied: s.applied?.id,
    history: s.history,
    job: s.board.job,
    versions: versions.map(({ rules, ...v }) => ({
      interactions: rules
        .filter((r) => r.motion)
        .map(({ motion }) => describeMotion(motion)),
      ...v,
      changes: rules.length,
    })),
    legacy: s.sets.map((x) => ({
      id: x.id,
      created: x.created,
      selector: x.target.selector,
      designs: x.designs.map(({ id, name, plan, ref }) => ({
        id,
        name,
        ref,
        reason: plan.reason,
      })),
    })),
  };
}
function inputOptions(b, s) {
  const amount = Number(b.amount),
    count = Number(b.count);
  ok(
    Number.isInteger(amount) && amount >= 0 && amount <= 100,
    "幅度应在 0–100 之间",
  );
  ok(Number.isInteger(count) && count >= 1 && count <= 8, "请选择 1 到 8 版");
  const regions = (b.regions || []).slice(0, 12).map(targetOf);
  const locks = (b.locks || []).filter((k) =>
    ["layout", "color", "type", "crop", "motion", "radius"].includes(k),
  );
  const refs = [...new Set((b.refs || []).map((id) => reference(id).id))].slice(
    0,
    3,
  );
  const model = b.model || "",
    effort = b.effort || "";
  ok(
    !model || /^[a-z0-9][a-z\d._-]{1,85}$/i.test(model),
    "请选择可用的 Codex 模型",
  );
  ok(
    !effort ||
      ["minimal", "low", "medium", "high", "xhigh", "max", "ultra"].includes(
        effort,
      ),
    "不支持该思考程度",
  );
  const parent = version(s, b.parent);
  const target = targetOf(b.target);
  if (s.kind === "sheet") target.stepReady = false;
  ok(
    !regions.some(
      (x) =>
        x.selector === target.selector || x.inside.includes(target.selector),
    ),
    "所选部件已锁定，请先解锁",
  );
  const previous = s.board.versions.find(
    (v) =>
      v.batch === b.exclude &&
      v.source === b.source &&
      v.target.selector === target.selector &&
      v.parent === parent.id,
  );
  const exclude = previous
    ? [...new Set([...(previous.excludedBatches || []), previous.batch])].slice(
        -48,
      )
    : [];
  const selected = s.board.comments.filter((x) => b.comments?.includes(x.id));
  return {
    target,
    exclude,
    amount,
    count,
    parent: parent.id,
    regions,
    locks,
    refs,
    model,
    effort,
    intent: String(b.intent || "")
      .trim()
      .slice(0, 700),
    comments: selected.map((c) => ({
      id: c.id,
      version: c.version,
      selector: c.target.selector,
      text: c.text,
      replies: c.replies.map((r) => r.text),
    })),
  };
}
function catalogNotes(t, ids) {
  return [...new Set(ids.length ? ids : matchesFor(t))]
    .slice(0, 5)
    .map((id) => {
      const x = reference(id);
      return {
        id,
        name: x.zhName,
        url: x.demo,
        license: x.manifest.source.license,
        summary: x.manifest.summary,
      };
    });
}
function versionsFor(p, s, batch, source, opts, drafts) {
  const board = s.board,
    parent = version(s, opts.parent);
  ok(
    !parent.revision ||
      (parent.revision === p.revision && parent.route === p.pathname),
    "父版本与当前项目起点不一致",
  );
  const target = opts.target,
    accepted = [],
    reuse = [];
  const filter = drawFilter(board, p, source, opts, parent);
  for (let i = 0; i < drafts.length; i++) {
    let result;
    try {
      result = compose(parent, target, drafts[i], {
        ...opts,
        patch:
          drafts[i].rules.some((r) => r.motion) ||
          source === "codex" ||
          source === "manual" ||
          source === "look" ||
          ["heading", "text", "link", "brand", "image"].includes(target.role),
      });
    } catch (e) {
      if (["local", "codex"].includes(source) && drafts.length > 1) {
        filter.events.push({ index: i, reason: e.message });
        continue;
      }
      throw e;
    }
    const decision = filter.inspect(result.rules, i);
    if (!decision) continue;
    if (decision !== true) {
      reuse.push(decision);
      continue;
    }
    // Carry the actual components and rules used by this layer, linked to their own source.
    const knowledge = [
      ...new Set([...result.knowledge, ...rulesFor(target)]),
    ].slice(0, 6);
    const index = JSON.parse(read("catalog/knowledge-index.json"));
    const record = {
      ...result,
      target,
      excludedBatches: opts.exclude,
      number: board.versions.length + accepted.length + 1,
      id: batch + "-" + accepted.length,
      batch,
      parent: parent.id,
      source,
      amount: opts.amount,
      locks: opts.locks,
      regions: opts.regions,
      intent: opts.intent,
      comments: opts.comments,
      created: iso(),
      route: p.pathname,
      revision: p.revision,
      material: catalogNotes(target, [
        ...result.refs,
        ...result.rules.filter((r) => r.motion).map((r) => r.motion.id),
      ]),
      principles: index
        .filter((k) => knowledge.includes(k.id))
        .map((k) => ({
          id: k.id,
          name: k.name,
          summary: k.summary,
          review: k.reviewStatus,
        })),
    };
    accepted.push(record);
    if (accepted.length >= opts.count) break;
  }
  if (source === "codex") log(batch, "deduplication.json", filter.events);
  if (!accepted.length && reuse.length) {
    const batch = reuse[0].batch;
    opts.reused = true;
    return reuse.filter((v) => v.batch === batch).slice(0, opts.count);
  }
  if (!accepted.length && source === "local" && opts.exclude?.length) return [];
  ok(accepted.length, "没有新的可变项，请检查锁定范围或换个方案");
  board.versions.unshift(...accepted);
  return accepted;
}
function local(p, s, b, source) {
  const opts = inputOptions(b, s),
    t = opts.target;
  const parent = version(s, opts.parent),
    batch = randomUUID();
  if (!opts.amount && source === "local")
    return { same: true, ids: [parent.id] };
  let drafts;
  if (source === "local") {
    const pool = localOptions(t, opts.amount, opts.intent);
    const offset = opts.intent || opts.refs.length ? 0 : Number(b.offset || 0);
    ok(Number.isInteger(offset) && offset >= 0, "起点无效");
    drafts = pool
      .slice(offset % pool.length)
      .concat(pool.slice(0, offset % pool.length));
    const available = motions(p, opts);
    if (available.length) {
      drafts = quickDeck(opts, available);
    } else if (opts.refs.length) {
      const hand = reference(opts.refs[0]);
      const matching = drafts.find((d) => d.refs.includes(hand.id));
      if (matching)
        drafts = [matching, ...drafts.filter((d) => d !== matching)];
      else {
        const { v, add } = draft(
          t,
          hand.zhName + " · 材质",
          "从组件源码提取可读色对和表面细节，保留当前结构。若需要新的结构，可选 Codex 创作。",
          [hand.id],
          rulesFor(t),
        );
        const values = hand.styleReference?.declarations || {};
        const safe = Object.fromEntries(
          Object.entries(values).filter(([k]) =>
            [
              "border-radius",
              "font-weight",
              "box-shadow",
              "color",
              "background-color",
            ].includes(k),
          ),
        );
        if (
          !safe.color ||
          !safe["background-color"] ||
          t.controls?.inputs > 0
        ) {
          delete safe.color;
          delete safe["background-color"];
        }
        if (Object.keys(safe).length) {
          add("self", safe);
          drafts.unshift(v);
        } else
          throw Error(
            "该参考没有适合当前部件的本地样式，请切换到 Codex 创作或移除参考",
          );
      }
    }
  } else if (source === "look") {
    const look = looks().find((l) => l.id === b.look);
    ok(look, "外观已移除，请重新选择");
    const { v, add } = draft(
      t,
      "沿用 · " + look.name,
      "沿用 " + look.project + " 的" + look.label + "外观，保留本页原有交互。",
      [],
      look.knowledge,
    );
    add("self", look.style);
    drafts = [v];
    opts.amount = 100;
  } else if (source === "manual") {
    const { v, add } = draft(
      t,
      "手调 · " + t.label,
      "只修改一项，沿用其余布局和组件。",
      [],
      rulesFor(t),
    );
    ok(
      [
        "border-radius",
        "padding",
        "font-size",
        "font-weight",
        "gap",
        "background-color",
        "color",
        "letter-spacing",
        "max-width",
        "font-family",
      ].includes(b.property) &&
        typeof b.value === "string" &&
        !/[;{}]/.test(b.value),
      "手调属性无效",
    );
    add("self", declarations(b.property + ":" + b.value, 100));
    drafts = [v];
    opts.amount = 100;
  } else {
    const from = version(s, b.from);
    ok(
      from.revision === p.revision && from.route === p.pathname,
      "只能合并同页面、同起点的版本",
    );
    const combined = combine(parent, from, t, opts);
    const keys = new Set([...Object.values(t.parts), ...t.inside]);
    drafts = [
      {
        ...combined,
        rules: combined.rules.filter(
          (r) => keys.has(r.owner) || keys.has(r.selector),
        ),
        from: from.id,
      },
    ];
    opts.amount = 100;
  }
  const accepted = versionsFor(p, s, batch, source, opts, drafts);
  if (!accepted.length) return { exhausted: true };
  save(p, s);
  return {
    reused: !!opts.reused,
    batch: accepted[0].batch,
    ids: accepted.map((x) => x.id),
  };
}
function rememberJob(p, id, status, phase) {
  const s = load(p);
  if (s.board.job?.id !== id) return;
  const job = s.board.job;
  job.status = status;
  job.phase = phase;
  if (status !== "running") job.finished = iso();
  save(p, s);
  log(id, "status.json", job);
}
function submit(p, s, opts) {
  const rev = check(p, s);
  const target = opts.target,
    base = version(s, opts.parent);
  const brief = buildBrief(
    p,
    target,
    opts,
    base,
    opts.comments,
    s.board.decisions,
  );
  brief.priorDesigns = previousVersions(s.board, p, "codex", opts)
    .slice(0, 8)
    .map((v) => ({
      name: v.name,
      changes: v.rules
        .filter((r) => Object.values(target.parts).includes(r.selector))
        .slice(-6)
        .map(({ slot, style }) => ({ slot, style })),
    }));
  const id = makeRun();
  log(id, "manifest.json", { project: p.id, id, rev, options: opts, ...brief });
  const job = {
    id,
    status: "running",
    phase: "正在连接 Codex",
    created: iso(),
    parent: base.id,
    target: target.label,
    count: opts.count,
  };
  s.board.job = job;
  save(p, s);
  log(id, "status.json", job);
  const run = generate(
    { brief, dir: dir(id), model: opts.model, effort: opts.effort },
    (phase) => {
      if (run.cancelled) return;
      rememberJob(
        p,
        id,
        "running",
        {
          "thread.started": "会话已连接",
          "turn.started": "Codex 正在设计 " + opts.count + " 版",
          "turn.completed": "检查范围与锁定项",
        }[phase],
      );
    },
  );
  jobs.set(p.id, run);
  run.promise
    .then((drafts) => {
      if (run.cancelled) return;
      const current = load(p);
      ok(
        current.board.job?.id === id && check(p, current) === rev,
        "创作期间项目发生变化",
      );
      const accepted = versionsFor(p, current, id, "codex", opts, drafts);
      current.board.job.ids = accepted.map((v) => v.id);
      current.board.job.reused = !!opts.reused;
      log(id, "candidates.json", accepted);
      save(p, current);
      rememberJob(
        p,
        id,
        "complete",
        (opts.reused ? "复用已有 " : "已生成 ") +
          accepted.length +
          " 版" +
          (opts.count > accepted.length
            ? " · 已过滤 " + (opts.count - accepted.length) + " 版"
            : ""),
      );
    })
    .catch((e) => {
      if (!run.cancelled)
        rememberJob(p, id, "failed", String(e.message).slice(0, 480));
    })
    .finally(() => {
      if (jobs.get(p.id) === run) jobs.delete(p.id);
    });
  return { job: id };
}

function diffFor(p, id, old, result) {
  const paths = locations(p);
  let patch = "";
  for (const key of p.kind === "sheet" ? ["effects"] : ["layout", "effects"]) {
    const ext = p.kind === "sheet" ? ".css" : ".tsx";
    const a = dir(id) + "/before-" + key + ext,
      b = dir(id) + "/after-" + key + ext;
    log(id, path.basename(a), old[key] ?? "");
    log(id, path.basename(b), result[key] ?? "");
    const r = spawnSync("diff", ["-u", a, b], {
      encoding: "utf8",
      maxBuffer: 4 * 1024 * 1024,
    });
    ok([0, 1].includes(r.status), "无法计算源码差异");
    const name = path.relative(
      p.dir,
      key === "layout" ? paths.layout : paths.file,
    );
    patch += r.stdout
      .replace(/^--- .*$/m, "--- a/" + name)
      .replace(/^\+\+\+ .*$/m, "+++ b/" + name);
  }
  log(id, "source.diff", patch);
  return patch.replace(
    /data:image\/svg\+xml;base64,[\w\/=+]+/g,
    "[内嵌点阵地图 · 可在 source.diff 查看原数据]",
  );
}
async function prepare(p, s, b) {
  const undo = b.undo === true,
    rev = check(p, s),
    before = snapshot(p),
    prev = s.applied || null;
  const selected = undo ? null : version(s, b.id);
  if (undo) ok(prev && prev.id === b.id, "最近写入记录已变动");
  else {
    ok(
      selected.revision === p.revision && selected.route === p.pathname,
      "候选与当前项目不一致",
    );
    ok(
      p.kind === "sheet" || prev || before.effects === null,
      "发现已有同名文件，停止写入",
    );
    ok(prev?.id !== selected.id, "此方案已应用");
  }
  const designs = undo ? [] : present(p, s, b.id);
  const after = undo ? prev.original : publish(p, before, designs);
  if (!undo && after.effects?.includes("data:image/svg+xml;base64,"))
    after.effects +=
      "\n/* " + mapLicense().replaceAll("*/", "* /").trim() + " */\n";
  const id = makeRun();
  const record = {
    id,
    type: undo ? "undo" : "apply",
    version: b.id,
    project: p.id,
    route: p.pathname,
    revision: rev,
    reason: String(b.reason || "").slice(0, 500),
    created: iso(),
    files:
      p.kind === "sheet" ? [locations(p).file] : Object.values(locations(p)),
  };
  const patch = diffFor(p, id, before, after);
  ok(patch, "当前方案与源码相同，无需写入");
  log(id, "manifest.json", { ...record, selected });
  let checks = [];
  if (!undo) {
    const report = await verify(
      p,
      selected,
      version(s, selected.parent),
      dir(id),
    );
    log(id, "verification.json", report);
    checks = report.results.map(
      ({ viewport, checks, violations, reducedMotion }) => ({
        width: viewport.width,
        reducedMotion,
        checks,
        violations,
      }),
    );
    ok(
      report.ok,
      checks
        .filter((row) => row.violations.length)
        .map((row) => row.width + "px · " + row.violations.join("、"))
        .join(" / "),
    );
  }
  review.set(p.id, { record, before, after, designs, undo });
  return { record, patch, checks };
}
async function commit(p, s, b) {
  const plan = review.get(p.id);
  ok(
    plan && plan.record.id === b.token && b.confirmed === true,
    "差异已过期，请重新审阅",
  );
  const { record, before, after, designs, undo } = plan;
  ok(record.revision === check(p, s), "源码发生变化，请重新审阅");
  review.delete(p.id);
  const prev = s.applied || null;
  log(record.id, "status.json", { status: "writing" });
  await replaceHost(p, before, after);
  try {
    s.applied = undo
      ? prev.previous
      : {
          id: record.version,
          original: before,
          baseHash: p.revision,
          hash: revision(p),
          designs,
          previous: prev,
        };
    s.history.unshift(record);
    s.board.base = undo ? s.applied?.id || "original" : record.version;
    save(p, s);
  } catch (error) {
    await replaceHost(p, after, before);
    throw error;
  }
  log(record.id, "status.json", { status: "complete", ...record });
  return record;
}
function coordinate(p, s, b) {
  const board = s.board,
    member = plain(b.member, 90),
    key = p.id + ":" + member;
  people.set(key, {
    project: p.id,
    member,
    label: String(b.label || "同伴").slice(0, 12),
    version: b.version,
    selector: b.selector,
    x: Number(b.x),
    y: Number(b.y),
    time: Date.now(),
  });
  for (const [k, v] of people) if (Date.now() - v.time > 5000) people.delete(k);
  return {
    peers: Array.from(people.values()).filter(
      (v) =>
        v.project === p.id && v.member !== member && v.version === b.version,
    ),
    comments: board.comments,
    job: board.job,
  };
}
export async function boardAction(p, action, b) {
  if (action === "presence") {
    const stat = fs.statSync(file(p), { throwIfNoEntry: false });
    const stamp = stat?.ino + "-" + stat?.mtimeMs;
    if (cachedPresence.get(p.id)?.stamp !== stamp) {
      const { comments, job } = load(p).board;
      cachedPresence.set(p.id, { stamp, board: { comments, job } });
    }
    return coordinate(p, cachedPresence.get(p.id), b);
  }
  const s = load(p),
    board = s.board;
  s.kind = p.kind || "next";
  if (p.kind === "sheet") p.revision = s.applied?.baseHash || revision(p);
  const run = jobs.get(p.id);
  if (board.job?.status === "running" && !run) {
    board.job.status = "interrupted";
    board.job.phase = "服务已重启，可重试本次创作";
    save(p, s);
  }
  if (action === "job") return { job: board.job };
  if (action === "state") return summary(p, s);
  if (action === "view") {
    const designs = present(p, s, b.id);
    const v = board.versions.find((row) => row.id === b.id);
    const check =
      v && p.kind !== "sheet"
        ? {
            selector: v.target.selector,
            base: present(p, s, v.parent),
            protectedTargets: (v.regions || []).map((r) => r.selector),
            parts: Object.values(v.target.parts),
            locks: v.locks || [],
          }
        : undefined;
    return { id: b.id, designs, check };
  }

  ok(run !== true, "正在写入，请稍后再试");
  if (action === "saveLook") {
    const target = targetOf(b.target),
      v = version(s, b.version),
      allowed = new Set([
        "background",
        "color",
        "font-size",
        "font-family",
        "font-weight",
        "letter-spacing",
        "border-radius",
      ]);
    const entries = Object.entries(b.style).filter(
      ([k, val]) =>
        allowed.has(k) && typeof val === "string" && !val.includes(";"),
    );
    const style = declarations(
      entries.map(([k, val]) => k + ":" + val).join(";"),
      100,
    );
    ok(
      Object.keys(style).length > 0 && !!style.background === !!style.color,
      "请成对提取前景和背景",
    );
    const look = {
      id: randomUUID(),
      name: plain(b.name, 52),
      project: p.name,
      label: target.label,
      version: v.id === "original" ? "原版" : "V" + v.number,
      knowledge: v.knowledge || [],
      style,
    };
    atomic(lookFile, JSON.stringify([look, ...looks()], null, 2));
    return { id: look.id };
  }
  if (action === "dropLook") {
    atomic(
      lookFile,
      JSON.stringify(
        looks().filter((l) => l.id !== b.id),
        null,
        2,
      ),
    );
    return { saved: true };
  }
  if (action === "comment") {
    const v = version(s, b.version),
      target = targetOf(b.target);
    const text = plain(b.text);
    board.comments.push({
      id: randomUUID(),
      version: v.id,
      project: p.id,
      route: p.pathname,
      target,
      text,
      replies: [],
      status: "待处理",
      created: iso(),
      author: String(b.author || "我").slice(0, 20),
      point: b.point,
    });
  } else if (["reply", "resolve", "reanchor"].includes(action)) {
    const c = board.comments.find((c) => c.id === b.id);
    ok(c, "评论已失效");
    if (action === "reply")
      c.replies.push({
        text: plain(b.text),
        author: String(b.author || "我").slice(0, 20),
        time: iso(),
      });
    if (action === "resolve")
      c.status = c.status === "待处理" ? "已处理" : "待处理";
    if (action === "reanchor") {
      (c.previous ??= []).push(c.target);
      c.target = targetOf(b.target);
      c.point = b.point;
    }
  } else if (action === "archive") {
    const v = version(s, b.id);
    ok(v.batch, "原版不能归档");
    board.archived = board.archived.includes(v.batch)
      ? board.archived.filter((x) => x !== v.batch)
      : [...board.archived, v.batch];
  } else if (action === "favorite") {
    const v = version(s, b.id);
    if (board.favorites.includes(v.id))
      board.favorites = board.favorites.filter((k) => k !== v.id);
    else board.favorites.push(v.id);
  } else if (action === "adopt" || action === "reject") {
    const v = version(s, b.id);
    if (action === "adopt") board.base = v.id;
    board.decisions.unshift({
      id: v.id,
      time: iso(),
      action,
      role: v.target?.role,
      refs: v.refs,
      rules: v.knowledge,
      reason: String(b.reason || "").slice(0, 500),
    });
  } else if (action === "cancel") {
    ok(run?.stop && board.job?.id === b.id, "该任务已结束");
    run.cancelled = true;
    run.stop();
    jobs.delete(p.id);
    rememberJob(p, b.id, "cancelled", "已取消，先前版本保留");
    return { id: b.id };
  } else {
    ok(!run, "已有创作任务进行中");
    if (action === "retry") {
      ok(
        board.job?.id === b.id &&
          ["cancelled", "interrupted", "failed"].includes(board.job.status),
        "此任务不可重试",
      );
      const old = JSON.parse(read(dir(b.id) + "/manifest.json"));
      ok(
        old.project === p.id && old.rev === check(p, s),
        "项目已变更，请重新选取",
      );
      return submit(p, s, old.options);
    }
    if (action === "draw" && b.source === "codex" && Number(b.amount) !== 0)
      return submit(p, s, inputOptions(b, s));
    if (["draw", "manual", "mix", "look"].includes(action))
      return local(p, s, b, action === "draw" ? "local" : action);
    if (action === "prepare") {
      jobs.set(p.id, true);
      try {
        return await prepare(p, s, b);
      } finally {
        jobs.delete(p.id);
      }
    }
    if (action === "commit") {
      jobs.set(p.id, true);
      try {
        return await commit(p, s, b);
      } finally {
        jobs.delete(p.id);
      }
    }
    throw Error("未支持的操作");
  }
  save(p, s);
  return { saved: true };
}
