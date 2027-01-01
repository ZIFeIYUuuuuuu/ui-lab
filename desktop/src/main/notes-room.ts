import { WebContentsView, clipboard, type BrowserWindow } from "electron";
import type { State, Project, Target } from "../shared/contracts";
import {
  notesAction,
  revisionOf,
  type NotesAction,
  type Member,
  type Pin,
  type Feedback,
  type Frame,
  type CanvasData,
} from "../shared/notes";
import {
  Notebook,
  checkText,
  versionKey,
  thumb,
  type Edition,
} from "./notes-store";
import { Visitors } from "./visitors";
import type { HostView } from "./host-view";
import type { Stage } from "./stage";
import type { SourceEngine } from "./source";
import type { Batch } from "./note-batch";
import { bundle, storage, mkdir } from "./paths";
import path from "node:path";
import fs from "node:fs";
import { locate } from "./structure";
import { frameUrl } from "./motion-study";
import { assertClean } from "./trees";
import { nativeImage } from "electron";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

export class NotesRoom {
  private book?: Notebook;
  private edition?: Edition;
  private host?: HostView;
  private layer?: WebContentsView;
  private timer?: NodeJS.Timeout;
  private frame?: Frame;
  private frozen?: Buffer;
  private epoch = 0;
  private peers = new Map<string, { member: Member; at: number }>();
  private owner: Member = { id: "owner", name: "主持人", color: "#5542de" };
  private visitors = new Visitors(
    (id, name, epoch, action) => this.guest(id, name, epoch, action),
    () => this.revoke(),
  );
  private selected = new Set<string>();
  private archive?: Edition;
  private active?: string;
  private moving?: string;
  private hidden = false;
  private tool: CanvasData["tool"] = "point";
  private waiting = false;
  private currentCard = "";
  private last?: Edition;
  constructor(
    private window: BrowserWindow,
    private state: State,
    private stage: Stage,
    private source: SourceEngine,
    private emit: () => void,
    private dispatch: (action: NotesAction) => Promise<void>,
    private notify: (s: string, file?: string) => void,
  ) {
    stage.overlay = (host) => {
      if (!this.layer) return;
      this.layer.setVisible(!!host && host === this.host);
      if (host === this.host && host?.rectangle)
        this.layer.setBounds(host.rectangle);
    };
  }
  mount(project: Project) {
    this.book = new Notebook(project);
    this.currentCard = "";
    this.changed();
  }
  reset() {
    this.book = undefined;
    this.last = undefined;
    this.currentCard = "";
    this.state.feedbackCount = 0;
    this.state.reviewItems = [];
    this.state.pendingNotes = 0;
  }
  changed() {
    if (
      !this.book ||
      this.currentCard === this.state.current ||
      this.state.active !== this.book.project.id
    )
      return;
    this.currentCard = this.state.current;
    const key = versionKey(this.book.project, this.state, this.source);
    const tx = this.state.history.find((h) => h.canUndo)?.id;
    const applied =
      this.state.current === "original" && tx
        ? this.book.editions.find((e) => e.transaction === tx)
        : undefined;
    const c = this.state.cards.find((c) => c.id === this.state.current);
    this.last = applied ?? this.book.open(key, c?.name ?? "原版");
    const batch = this.source.active?.options?.batch;
    if (batch && this.source.active?.card.stage === "ready") {
      this.book.duplicate(
        batch.parent,
        this.last,
        batch.rows,
        batch.rows.map(
          (row) => batch.results?.[row.pin.target] ?? "请查看实际变更",
        ),
      );
    }
    this.counts();
  }
  private counts() {
    this.state.feedbackCount = this.last?.posts.length ?? 0;
    this.state.reviewItems =
      this.last?.posts
        .filter((p) => this.last?.batch?.includes(p.id))
        .map((p) => ({
          id: p.id,
          no: p.no,
          body: p.text,
          target: p.pin.target,
          purpose: p.purpose ?? "样式",
          done: p.status === "已解决",
          expect: p.expect,
          action: p.verifiedAction,
          at: p.evidence?.at,
        })) ?? [];
    this.state.pendingNotes =
      this.last?.posts.filter(
        (p) => this.last?.batch?.includes(p.id) && p.status !== "已解决",
      ).length ?? 0;
  }
  unreviewed(key: string) {
    const e = this.book?.get(key);
    return !!e?.posts.some(
      (p) => e.batch?.includes(p.id) && p.status !== "已解决",
    );
  }
  guard() {
    this.changed();
    if (this.state.pendingNotes) throw Error("请进入评论并逐条复查本次修改");
  }
  committed(transaction: string) {
    if (this.last?.posts.length && this.book) {
      this.last.transaction = transaction;
      this.book.save();
    }
  }
  private broadcast(image = false) {
    if (!this.edition || !this.frame || !this.book || !this.layer) return;
    const canvas = this.canvas();
    const panel = {
      archive: this.archive,
      key: canvas.key,
      version: canvas.version,
      route: this.book.project.route,
      posts: this.edition.posts,
      members: canvas.members,
      paused: !!this.frozen,
      active: this.active,
      move: this.moving,
      hidden: this.hidden,
      tool: this.tool,
      sharing: !!this.visitors.url,
      expires: this.visitors.expires,
      selected: [...this.selected],
      batch: this.edition.batch,
      history: this.book.editions
        .filter((e) => e.posts.length && e !== this.edition)
        .map((e) => ({ key: e.key, name: e.name, count: e.posts.length })),
      missing: this.edition.posts
        .filter((p) => !this.frame?.spots.some((t) => t.id === p.pin.target))
        .map((p) => p.id),
    };
    this.state.board = panel;
    this.counts();
    this.layer.webContents.send("ui:board", {
      ...canvas,
      ...(image ? { image: this.dataUrl() } : {}),
    });
    this.emit();
  }
  private dataUrl() {
    return this.frozen
      ? "data:image/png;base64," + this.frozen.toString("base64")
      : undefined;
  }
  private canvas(): CanvasData {
    return {
      key: this.edition!.key,
      version: this.edition!.name,
      epoch: this.epoch,
      frame: this.frame!,
      paused: !!this.frozen,
      posts: this.edition!.posts.map(({ shot, ...p }) => p),
      active: this.active,
      move: this.moving,
      tool: this.tool,
      hidden: this.hidden,
      members: [this.owner, ...[...this.peers.values()].map((p) => p.member)],
    };
  }
  private guest(id: string, name: string, epoch: number, action?: Feedback) {
    if (!this.frozen || !this.layer || !this.edition) throw Error("评审已结束");
    const peer = this.peers.get(id);
    if (!peer && this.peers.size >= 10) throw Error("成员已满");
    const member = peer?.member ?? {
      id,
      name,
      color: ["#cc5037", "#00766b", "#a83d80", "#1264b1"][this.peers.size % 4]!,
    };
    const renamed = member.name !== name;
    member.name = checkText(name);
    if (member.name === "主持人") member.name = "访客 · 主持人";
    this.peers.set(id, { member, at: Date.now() });
    if (action && epoch !== this.epoch) throw Error("画面已变化");
    // Guests address a region by its index within this frozen scene.
    // Never accept a CSS selector or a write command from the network.
    if (action && "pin" in action && action.pin) {
      if (!/^n[0-9]+$/.test(action.pin.target)) throw Error("无效位置");
      const spot = this.frame?.spots[Number(action.pin.target.slice(1))];
      if (!spot) throw Error("位置已失效");
      action.pin.target = spot.id;
    }
    if (action) this.feedback(member, action);
    if (!peer || action?.op === "add" || action?.op === "reply" || renamed)
      this.broadcast();
    else if (action) this.layer.webContents.send("ui:board", this.canvas());
    const data = this.canvas();
    const aliases = new Map(data.frame.spots.map((s, i) => [s.id, "n" + i]));
    const encode = (pin: Pin) => ({
      ...pin,
      target: aliases.get(pin.target) ?? "outside",
    });
    const frame = {
      ...data.frame,
      path: "",
      spots: data.frame.spots.map((s, i) => ({ ...s, id: "n" + i })),
    };
    const posts = data.posts.map((p) => ({
      id: p.id,
      no: p.no,
      text: p.text,
      author: p.author,
      at: p.at,
      revision: p.revision,
      status: p.status,
      replies: p.replies,
      label: "评论 " + p.no,
      pin: encode(p.pin),
    }));
    const members = data.members.map((m) => ({
      ...m,
      cursor: m.cursor && encode(m.cursor),
    }));
    return {
      ...data,
      posts,
      members,
      frame,
      active: undefined,
      move: undefined,
      hidden: false,
      tool: "point" as const,
      image: epoch === this.epoch ? undefined : this.dataUrl(),
    };
  }
  private feedback(who: Member, action: Feedback) {
    const edition = this.edition!,
      frame = this.frame!;
    if (
      "pin" in action &&
      action.pin &&
      !frame.spots.some((s) => s.id === action.pin?.target)
    )
      throw Error("位置失效，请重新指认");
    if (action.op === "pointer") {
      who.cursor = action.pin;
      return;
    }
    if (action.op === "add") {
      const row = this.book!.add(
        edition,
        action.pin,
        action.text,
        who.name,
        this.frozen ? thumb(this.frozen, frame, action.pin) : undefined,
      );
      if (who === this.owner) {
        this.active = row.id;
        this.hidden = false;
      }
    } else {
      const row = this.post(action.id);
      if (row.replies.length >= 80) throw Error("回复数量已达上限");
      row.replies.push({
        author: who.name,
        text: checkText(action.text),
        at: new Date().toISOString(),
      });
      row.revision++;
      if (row.status === "已解决") row.status = "待复查";
      this.book!.save();
    }
  }
  private revoke() {
    this.visitors.stop();
    this.peers.clear();
    this.owner.cursor = undefined;
    this.broadcast();
  }
  private post(id: string) {
    const row = this.edition?.posts.find((p) => p.id === id);
    if (!row) throw Error("这条评论不属于当前版本");
    return row;
  }
  private async readFrame() {
    const frame = await this.host!.reviewFrame();
    const expected = this.book!.project.route;
    if (
      frame.path !== expected &&
      frame.path.replace(/\/$/, "") !== expected.replace(/\/$/, "")
    )
      throw Error("预览已跳转，请按当前路由重新挂载后评论");
    return frame;
  }
  private async begin(freezeNow = false) {
    if (
      this.layer ||
      !this.book ||
      !this.last ||
      this.state.compare ||
      this.state.picking ||
      this.state.server !== "ready" ||
      this.source.busy
    )
      throw Error("请等待单页预览就绪，并结束拾取和生成");
    this.host = this.stage.selected;
    this.edition = this.last;
    if (freezeNow) await this.freeze();
    else this.frame = await this.readFrame();
    this.tool = "point";
    this.hidden = false;
    this.epoch++;
    this.archive = undefined;
    this.selected.clear();
    this.active = undefined;
    this.moving = undefined;
    const layer = new WebContentsView({
      webPreferences: {
        sandbox: true,
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(bundle, "../preload/notes.cjs"),
        backgroundThrottling: false,
      },
    });
    this.layer = layer;
    layer.setBackgroundColor("#00000000");
    layer.setBorderRadius(8);
    const wc = layer.webContents;
    wc.setWindowOpenHandler(() => ({ action: "deny" }));
    wc.on("will-navigate", (event) => event.preventDefault());
    wc.ipc.handle("ui:submit", async (event, input) => {
      if (
        this.layer !== layer ||
        event.sender !== wc ||
        event.senderFrame !== wc.mainFrame
      )
        return false;
      const parsed = notesAction.safeParse(input);
      if (!parsed.success || !["add", "reply"].includes(parsed.data.op))
        return false;
      await this.dispatch(parsed.data);
      return this.state.notice?.level !== "error";
    });
    wc.ipc.on("ui:note", (event, input) => {
      if (
        this.layer !== layer ||
        event.sender !== wc ||
        event.senderFrame !== wc.mainFrame
      )
        return;
      const action = notesAction.safeParse(input);
      if (action.success) {
        if (action.data.op === "pointer") {
          if (this.visitors.url) this.owner.cursor = action.data.pin;
          return;
        }
        void this.dispatch(action.data);
      }
    });
    wc.ipc.on("ui:ready", () => {
      if (this.layer === layer) this.broadcast(true);
    });
    try {
      await wc.loadFile(path.join(bundle, "../walkthrough/index.html"));
      this.window.contentView.addChildView(layer);
      this.stage.layout();
      this.broadcast(true);
      this.timer = setInterval(() => void this.tick(), 480);
    } catch (error) {
      await this.leave();
      throw error;
    }
  }
  private async tick() {
    if (this.waiting || !this.layer || !this.host) return;
    this.waiting = true;
    const layer = this.layer;
    try {
      let update = false;
      for (const [id, p] of this.peers)
        if (Date.now() - p.at > 6000) {
          this.peers.delete(id);
          update = true;
        }
      if (!this.frozen) {
        const frame = await this.readFrame();
        if (this.layer !== layer || this.frozen) return;
        if (JSON.stringify(frame) !== JSON.stringify(this.frame)) {
          this.frame = frame;
          update = true;
        }
      }
      if (update) this.broadcast();
    } catch {
      if (this.layer === layer) this.dispatch({ op: "leave" });
    } finally {
      this.waiting = false;
    }
  }
  async leave() {
    clearInterval(this.timer);
    this.visitors.stop();
    this.peers.clear();
    const layer = this.layer;
    this.layer = undefined;
    if (layer) {
      if (!this.window.isDestroyed())
        this.window.contentView.removeChildView(layer);
      layer.webContents.close({ waitForBeforeUnload: false });
    }
    if (this.frozen && this.host && !this.host.wc.isDestroyed())
      await this.host.pauseForReview(false).catch(() => {});
    this.owner.cursor = undefined;
    this.host = undefined;
    this.frozen = undefined;
    this.frame = undefined;
    this.edition = undefined;
    this.state.board = undefined;
  }
  private async freeze() {
    const host = this.host!;
    const counts = await host.pauseForReview(true);
    try {
      this.frame = await this.readFrame();
      this.frozen = await host.screenshot();
      this.epoch++;
      this.broadcast(true);
      this.notify(
        "已定格 · " +
          counts.animations +
          " 个动画，" +
          counts.media +
          " 个媒体。脚本计时可能继续",
      );
    } catch (e) {
      await host.pauseForReview(false);
      throw e;
    }
  }
  async addCritique(
    items: {
      index: number;
      target: string;
      marker: string;
      body: string;
      expect: string;
      image: string;
    }[],
  ) {
    this.changed();
    if (!this.book || !this.last || this.layer || !items.length)
      throw Error("请先回到单页预览");
    const edition = this.last;
    if (edition.posts.length + items.length > 200)
      throw Error("本版意见已达上限");
    const view = this.stage.selected;
    const inputs = [];
    for (const item of items) {
      const target = await view.pick(item.target);
      if (target.selector !== item.target)
        throw Error("评审定位发生变化，请重新采集");
      const image = nativeImage
        .createFromDataURL(item.image)
        .resize({ width: 350 })
        .toJPEG(78);
      inputs.push({
        ...item,
        image: "data:image/jpeg;base64," + image.toString("base64"),
      });
    }
    await view.reveal(inputs[0]!.target);
    if (this.last !== edition || view !== this.stage.selected)
      throw Error("评审对象已变化");
    const result = inputs.map((input) => {
      const prior = edition.posts.find(
        (p) =>
          p.author === "视觉评审" &&
          p.text.startsWith("视觉评审 " + input.marker + " ·"),
      );
      const row =
        prior ??
        this.book!.add(
          edition,
          { target: input.target, x: 0.5, y: 0.5, kind: "point", dx: 0, dy: 0 },
          input.body,
          "视觉评审",
          input.image,
        );
      if (!prior) {
        row.purpose = "样式";
        row.expect = input.expect;
      }
      return { index: input.index, no: row.no };
    });
    this.book.save();
    this.counts();
    await this.begin();
    this.broadcast();
    return result;
  }
  private async frameNote(clipId: string, id: string) {
    const data = this.state.studio.clips.find((c) => c.id === clipId);
    const note = data?.notes.find((n) => n.id === id);
    const active =
      this.state.cards.find((c) => c.id === this.state.current)?.versionId ??
      this.state.appliedVersion;
    if (
      !data ||
      !note ||
      !this.book ||
      data.route !== this.book.project.route ||
      data.version !== active
    )
      throw Error("请选择录制时的页面与版本再加入走查");
    const selector = data.target ?? this.state.target?.selector;
    if (!selector || this.state.target?.selector !== selector)
      throw Error("请先拾取录制时的部件");
    const view = this.stage.selected,
      target = await view.pick(selector);
    if (target.selector !== selector) throw Error("录制目标已变化，请重新确认");
    await view.reveal(selector);
    await view.settle();
    this.changed();
    if (!this.layer) await this.begin();
    const edition = this.edition!;
    const found = edition.posts.find((p) => p.evidence?.note === id);
    if (found) {
      this.active = found.id;
      this.broadcast();
      return;
    }
    if (!this.frame?.spots.some((el) => el.id === selector))
      throw Error("无法定位录制目标，请先展开它");
    const at = data.frames[note.index]!;
    const image = nativeImage
      .createFromDataURL(frameUrl(data, note.index))
      .resize({ width: 350 })
      .toJPEG(78);
    const row = this.book.add(
      edition,
      { target: selector, x: 0.5, y: 0.5, kind: "point", dx: 0, dy: 0 },
      note.body,
      this.owner.name,
      "data:image/jpeg;base64," + image.toString("base64"),
    );
    row.evidence = {
      clip: clipId,
      note: id,
      index: note.index,
      at: at.at,
      change: at.change,
      version: active,
      route: data.route,
      pointer: data.trace?.pointer?.length ?? 0,
    };
    row.purpose = "交互";
    this.active = row.id;
    this.selected.add(row.id);
    this.book.save();
    this.broadcast();
  }
  async command(a: NotesAction) {
    if (a.op === "frameNote") return this.frameNote(a.clip, a.note);
    if (a.op === "enter" || a.op === "snapshot") {
      this.changed();
      await this.begin(a.op === "snapshot");
      return;
    }
    if (a.op === "leave") {
      await this.leave();
      return;
    }
    if (!this.layer || !this.book || !this.edition || !this.frame || !this.host)
      throw Error("请先开启网页评论");
    const { host, book, edition } = this;
    switch (a.op) {
      case "tool":
        this.tool = a.tool;
        this.hidden = false;
        this.active = undefined;
        this.moving = undefined;
        break;
      case "focus": {
        const row = this.post(a.id);
        this.active = row.id;
        this.hidden = false;
        if (!this.frozen && row.pin.target === "@page") {
          const page = this.frame.spots.find((t) => t.id === "@page");
          if (page) {
            const delta =
              (page.y + page.h * row.pin.y - 0.5) * this.frame.height;
            await host.command("Input.dispatchMouseEvent", {
              type: "mouseWheel",
              x: this.frame.width / 2,
              y: this.frame.height / 2,
              deltaX: 0,
              deltaY: delta,
            });
            await wait(150);
            this.frame = await this.readFrame();
          }
        }
        if (!this.frozen && row.pin.target !== "@page") {
          try {
            await host.reveal(row.pin.target);
            this.frame = await this.readFrame();
          } catch {
            this.notify("位置已改变，请重新指认");
          }
        }
        break;
      }
      case "hide":
        this.hidden = !this.hidden;
        this.active = undefined;
        break;
      case "pause":
        if (!this.frozen) {
          await this.freeze();
          return;
        }
        this.revoke();
        await host.pauseForReview(false);
        this.frozen = undefined;
        this.frame = await this.readFrame();
        this.epoch++;
        this.broadcast(true);
        return;
      case "wheel":
        if (!this.frozen) {
          await host.command("Input.dispatchMouseEvent", {
            type: "mouseWheel",
            x: a.x * this.frame.width,
            y: a.y * this.frame.height,
            deltaX: 0,
            deltaY: a.dy,
          });
          await wait(45);
          this.frame = await this.readFrame();
        }
        break;
      case "crop": {
        const p = this.post(a.id);
        if (!p.shot?.startsWith("data:image/jpeg;base64,"))
          throw Error("没有可用的现场截图");
        const file = path.join(
          mkdir(path.join(storage, "captures")),
          "spot-" + p.no + "-" + Date.now() + ".jpg",
        );
        fs.writeFileSync(file, Buffer.from(p.shot.split(",")[1]!, "base64"), {
          mode: 0o600,
          flag: "wx",
        });
        this.notify("已保存局部截图", file);
        return;
      }
      case "saveImage": {
        const file = path.join(
          mkdir(path.join(storage, "captures")),
          "review-" + Date.now() + ".png",
        );
        fs.writeFileSync(file, this.frozen ?? (await host.screenshot()), {
          mode: 0o600,
          flag: "wx",
        });
        this.notify("已保存脱敏截图", file);
        return;
      }
      case "invite":
        if (!this.frozen) await this.freeze();
        await this.visitors.start();
        await clipboard.writeText(this.visitors.url);
        this.notify("已复制本机评审链接 · 2 小时内有效");
        break;
      case "copyInvite":
        if (!this.visitors.url) throw Error("此链接已撤销");
        await clipboard.writeText(this.visitors.url);
        this.notify("已复制评审链接");
        break;
      case "revoke":
        this.revoke();
        return;
      case "archive":
        this.archive = a.key === edition.key ? undefined : book.get(a.key);
        break;
      case "back":
        this.archive = undefined;
        break;
      case "export":
        this.notify("已导出本版评论", book.export(this.archive ?? edition));
        return;
      case "copy":
        await clipboard.writeText(book.format(this.post(a.id)));
        this.notify("已复制评论");
        return;
      case "purpose": {
        const row = this.post(a.id);
        if (row.status === "已解决") throw Error("请先重新打开评论");
        row.purpose = a.purpose;
        row.expect = a.expect ? checkText(a.expect) : undefined;
        row.revision++;
        book.save();
        break;
      }
      case "select": {
        const p = this.post(a.id);
        if (p.status === "已解决") throw Error("请先重新打开评论");
        if (this.selected.has(p.id)) this.selected.delete(p.id);
        else if (this.selected.size < 12) this.selected.add(p.id);
        else throw Error("每批最多 12 条");
        break;
      }
      case "move":
        this.moving = this.post(a.id).id;
        this.active = undefined;
        this.tool = "point";
        break;
      case "cancelMove":
        this.moving = undefined;
        break;
      case "relocate": {
        const p = this.post(a.id);
        if (
          a.id !== this.moving ||
          !this.frame.spots.some((s) => s.id === a.pin.target)
        )
          throw Error("请重新指定位置");
        p.pin = a.pin;
        p.label = a.pin.target;
        p.revision++;
        p.shot = thumb(
          this.frozen ?? (await host.screenshot()),
          this.frame,
          a.pin,
        );
        p.status = "待处理";
        this.moving = undefined;
        this.active = p.id;
        book.save();
        break;
      }
      case "resolve":
      case "check":
      case "reject": {
        const p = this.post(a.id);
        if (a.op === "check" && p.status !== "已解决" && p.purpose === "交互") {
          const count = await host.wc.executeJavaScriptInIsolatedWorld(1023, [
            {
              code:
                "globalThis.__uiActions?.get(" +
                JSON.stringify(p.pin.target) +
                ")||0",
            },
          ]);
          if (!count)
            throw Error("请先退出评论，在候选上实际操作该部件，再确认通过");
          p.verifiedAction = "已操作 " + count + " 次，主持人确认通过";
        }
        p.status =
          a.op === "reject" || p.status === "已解决" ? "待处理" : "已解决";
        p.revision++;
        this.selected.delete(p.id);
        book.save();
        break;
      }
      case "add": {
        this.feedback(this.owner, a);
        const p = this.post(this.active!);
        if (!p.shot) {
          try {
            p.shot = thumb(await host.screenshot(), this.frame, p.pin);
            book.save();
          } catch {
            this.notify("评论已保存，现场截图未能保存");
          }
        }
        this.tool = "point";
        break;
      }
      case "reply":
        this.feedback(this.owner, a);
        break;
      case "pointer":
        if (this.visitors.url) {
          this.owner.cursor = a.pin;
        }
        return;
      case "batch":
        throw Error("批量任务请先确认范围");
    }
    this.broadcast();
  }
  async batch(ids: string[], revision: string): Promise<Batch> {
    if (
      !this.layer ||
      !this.host ||
      !this.edition ||
      !this.book ||
      this.last !== this.edition
    )
      throw Error("请在原版本提交评论");
    const rows = this.edition.posts.filter(
      (row) =>
        ids.includes(row.id) &&
        this.selected.has(row.id) &&
        row.status !== "已解决",
    );
    if (rows.length !== ids.length || revisionOf(rows) !== revision)
      throw Error("意见有变化，请重新核对选择");
    assertClean(
      this.book.project,
      this.source.active ? this.source.round?.base : undefined,
    );
    if (
      this.edition.posts.some(
        (p) =>
          this.edition?.batch?.includes(p.id) &&
          p.status !== "已解决" &&
          !ids.includes(p.id),
      )
    )
      throw Error("请确认或一并勾选上批未通过的意见");
    const targets: Target[] = [];
    await this.readFrame();
    for (const selector of new Set(rows.map((r) => r.pin.target))) {
      if (selector === "@page") throw Error("空白处的批注需先重新指认具体部件");
      const t = await this.host.pick(selector);
      if (
        t.selector !== selector ||
        t.bounds.width <= 0 ||
        t.bounds.height <= 0
      )
        throw Error("目标失效，请重新指认");
      if (
        this.state.locks.some(
          (lock) =>
            lock.selector === selector ||
            lock.inside.includes(selector) ||
            t.ancestors.includes(lock.selector),
        )
      )
        throw Error("所选评论包含已锁定部件");
      locate(
        this.source.active?.lease.dir ?? this.book.project.dir,
        t,
        this.book.project.route,
        !rows.some(
          (p) => p.pin.target === selector && p.purpose && p.purpose !== "样式",
        ),
      );
      targets.push(t);
    }
    targets.sort(
      (a, b) =>
        Number(
          rows.some((p) => p.pin.target === b.selector && p.purpose === "交互"),
        ) -
        Number(
          rows.some((p) => p.pin.target === a.selector && p.purpose === "交互"),
        ),
    );
    if (targets.length > 6) throw Error("单批最多 6 个部件");
    const batch = {
      id: randomUUID(),
      parent: this.edition.key,
      rows: structuredClone(rows).map(({ shot, ...p }) => p),
      targets,
    };
    this.visitors.stop();
    return batch;
  }
}
