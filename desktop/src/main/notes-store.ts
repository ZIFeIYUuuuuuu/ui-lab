import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { nativeImage } from "electron";
import type { Project, State } from "../shared/contracts";
import type { Post, Frame, Pin } from "../shared/notes";
import { absolute } from "../shared/notes";
import type { SourceEngine } from "./source";
import { storage, sha, git, writeJson, mkdir } from "./paths";
import { checkPublic } from "./structure";

export interface Edition {
  key: string;
  name: string;
  at: string;
  posts: Post[];
  batch?: string[];
  transaction?: string;
  source?: string;
  inputDigest?: string;
}
export function versionKey(
  project: Project,
  state: State,
  engine: SourceEngine,
) {
  const prefix = project.id + "/" + project.route + "/";
  const patch = engine.active?.patch;
  if (patch)
    return sha(
      prefix +
        engine.round!.base +
        (engine.round!.opts.batch?.id ??
          engine.round!.reopened?.choice.source?.walkthrough ??
          "") +
        JSON.stringify(
          Object.entries(patch.files)
            .map(([k, v]) => [k, sha(v)])
            .sort(),
        ),
    );
  const base = project.repository
    ? git(project.repository, "rev-parse", "HEAD")
    : "local";
  const current = state.cards.find((c) => c.id === state.current);
  const dirty =
    state.history.find((h) => h.canUndo)?.id ??
    (project.clean ? "clean" : state.url);
  return sha(
    prefix +
      base +
      dirty +
      (current
        ? current.id + current.name + state.target?.selector
        : "original"),
  );
}
export const checkText = (s: string) => {
  if (
    /(?:password|密码|密钥|authorization|bearer|access[_-]?token|api[_-]?key)\s*[:=： ]\s*\S+|sk-[\w-]{10,}|[\u0000-\u0008\u000b\u000c]/i.test(
      s,
    )
  )
    throw Error("评论中请勿填写敏感数据");
  return checkPublic(s);
};
export function thumb(image: Buffer, frame: Frame, pin: Pin) {
  const pos = absolute(frame, pin);
  if (!pos) return;
  const original = nativeImage.createFromBuffer(image);
  const { width, height } = original.getSize();
  const w = Math.min(
    width,
    Math.max(
      Math.round(width * 0.34),
      Math.round(Math.abs(pos.dx) * width) + 40,
    ),
  );
  const h = Math.min(
    height,
    Math.max(Math.round(w * 0.53), Math.round(Math.abs(pos.dy) * height) + 40),
  );
  const x = Math.round(
    Math.min(width - w, Math.max(0, (pos.x + pos.dx / 2) * width - w / 2)),
  );
  const y = Math.round(
    Math.min(height - h, Math.max(0, (pos.y + pos.dy / 2) * height - h / 2)),
  );
  return (
    "data:image/jpeg;base64," +
    original
      .crop({ x, y, width: w, height: h })
      .resize({ width: 320 })
      .toJPEG(80)
      .toString("base64")
  );
}
export function inputDigest(rows: Post[]) {
  return sha(
    JSON.stringify(
      rows
        .map((p) => [
          p.id,
          p.pin,
          p.text,
          p.replies,
          p.purpose,
          p.expect,
          p.evidence,
        ])
        .sort(),
    ),
  );
}
export class Notebook {
  private file: string;
  editions: Edition[];
  constructor(public project: Project) {
    this.file = path.join(
      storage,
      "walkthrough",
      project.id,
      sha(project.route) + ".json",
    );
    this.editions = fs.existsSync(this.file)
      ? JSON.parse(fs.readFileSync(this.file, "utf8")).editions
      : [];
    // Older reviews reference their parent by ID. Resolve local-only thumbnails
    // without putting screenshot bytes into a model request or a guest response.
    for (const e of this.editions) {
      if (e.source)
        for (const post of e.posts) {
          if (post.origin && !post.shot)
            post.shot = this.originalImage(e.source, post.origin, post.pin);
        }
    }
  }
  private originalImage(key: string, id: string, pin: Pin) {
    const parent = this.get(key)?.posts.find((p) => p.id === id);
    if (parent && JSON.stringify(parent.pin) === JSON.stringify(pin))
      return parent.shot;
    return undefined;
  }
  get(key: string) {
    return this.editions.find((e) => e.key === key);
  }
  open(key: string, name: string) {
    let edition = this.get(key);
    if (!edition) {
      edition = { key, name, at: new Date().toISOString(), posts: [] };
      this.editions.unshift(edition);
    }
    return edition;
  }
  save() {
    writeJson(this.file, {
      project: this.project.id,
      route: this.project.route,
      editions: this.editions,
    });
  }
  add(edition: Edition, pin: Pin, text: string, author: string, shot?: string) {
    if (edition.posts.length >= 200) throw Error("本版最多 200 条批注");
    const p: Post = {
      id: randomUUID(),
      no: edition.posts.length + 1,
      text: checkText(text),
      purpose:
        /拖|点击|键盘|快捷键|松手|切换|按下|焦点|回车|弹窗|打断|撤销|关闭|响应|快捷|交互|Esc/i.test(
          text,
        )
          ? "交互"
          : /结构|合并|移到|拆分|包裹|分组/.test(text)
            ? "结构"
            : "样式",
      author,
      revision: 1,
      at: new Date().toISOString(),
      pin,
      label: pin.target === "@page" ? "页面位置" : pin.target,
      shot,
      replies: [],
      status: "待处理",
    };
    edition.posts.push(p);
    this.save();
    return p;
  }
  duplicate(
    source: string,
    edition: Edition,
    rows: Post[],
    summaries: string[],
  ) {
    if (edition.batch) return;
    const copies = rows.map((row, i): Post => ({
      ...structuredClone(row),
      no: edition.posts.length + i + 1,
      id: randomUUID(),
      status: "待复查",
      origin: row.id,
      shot: this.originalImage(source, row.id, row.pin),
      outcome: summaries[i],
    }));
    edition.posts.push(...copies);
    edition.batch = copies.map((p) => p.id);
    edition.source = source;
    edition.inputDigest = inputDigest(rows);
    this.save();
  }
  export(edition: Edition) {
    const file = path.join(
      mkdir(path.join(storage, "exports")),
      "走查-" + Date.now() + ".md",
    );
    fs.writeFileSync(
      file,
      [
        "# " + this.project.name + " · " + edition.name,
        this.project.route + " · " + edition.key,
        ...edition.posts.map((p) => this.format(p)),
      ].join("\n\n"),
      { mode: 0o600, flag: "wx" },
    );
    return file;
  }
  format(p: Post) {
    return [
      "## #" + p.no + " · " + p.status,
      "定位 " +
        p.label +
        " · " +
        p.pin.kind +
        " · " +
        [p.pin.x, p.pin.y, p.pin.dx, p.pin.dy]
          .map((n) => n.toFixed(4))
          .join(", "),
      p.at + " " + p.author + " · " + p.text,
      ...p.replies.map((r) => r.at + " " + r.author + " · " + r.text),
      "类型 " + (p.purpose ?? "样式") + " · 验收 " + (p.expect || p.text),
      p.evidence
        ? "帧证据 " +
          p.evidence.clip +
          " · " +
          p.evidence.at +
          "ms · 第 " +
          (p.evidence.index + 1) +
          " 帧"
        : "",
      p.verifiedAction ?? "",
      p.outcome ? "修改说明 " + p.outcome : "",
    ].join("\n\n");
  }
}
