import React, { useState, useEffect, useLayoutEffect } from "react";
import {
  ArrowLeftRight,
  ArrowUpDown,
  Heart,
  SlidersHorizontal,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Dices,
  Ellipsis,
  History,
  LoaderCircle,
  Shuffle,
  Sparkles,
  Pointer,
  Keyboard,
  ListFilter,
  ScanLine,
  MessageCircle,
  MousePointer2,
  PanelTop,
  Play,
  X,
} from "lucide-react";
import { Panel, Icon, number } from "./panels.jsx";
import { useBoard } from "./useBoard.js";
import "./next.css";

function Viewport({ s }) {
  const [size, measure] = useState(() => [innerWidth, innerHeight]);
  useEffect(() => {
    const update = () => measure([innerWidth, innerHeight]);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const url = new URL(s.project.route);
  if (s.project.kind === "sheet") url.searchParams.set("uiCompose", "1");
  url.searchParams.set("studioProject", s.pid);
  url.searchParams.set("studioVersion", "A");
  const w = s.wide ? Math.min(390, size[0]) : size[0],
    h = size[1];
  const vertical = size[0] < 800;
  const editing =
    s.tools &&
    s.panel === "draw" &&
    !s.dialog &&
    !s.compare &&
    !s.wide &&
    w >= 1100;
  const scale = editing
    ? (w - 395) / w
    : s.compare
      ? vertical
        ? Math.min(1, (size[0] - 12) / w)
        : Math.min(1, (size[0] / 2 - 16) / w, (size[1] - 148) / h)
      : 1;
  const pane = (ref, title, tag) => (
    <div
      className="nl-canvas"
      style={{ width: w * scale, height: h * scale }}
      key={tag}
    >
      {s.compare && <strong className="nl-caption">{title}</strong>}
      <iframe
        title={tag}
        ref={ref}
        style={{ width: w, height: h, transform: "scale(" + scale + ")" }}
        src={url.href}
      />
    </div>
  );
  return (
    <div
      className={
        "nl-scenes" +
        (editing ? " nl-editing" : "") +
        (s.compare ? " paired" : "") +
        (s.wide ? " narrow" : "")
      }
    >
      {pane(s.frame, "当前 · " + s.version.name, "真实项目预览")}
      {s.compare &&
        pane(s.second, "对照 · " + s.get(s.compare)?.name, "对照版本预览")}
    </div>
  );
}
function useFreeBand(s) {
  const [band, set] = useState([32, innerHeight - 130]);
  useLayoutEffect(() => {
    const rows = Array.from(
      document.querySelectorAll(".next-lab .nl-mini,.next-lab .nl-dock"),
    );
    const measure = () => {
      let top = 25,
        bottom = innerHeight - 25;
      for (const row of rows) {
        const r = row.getBoundingClientRect();
        if (r.top < innerHeight / 2) top = Math.max(top, r.bottom + 26);
        else bottom = Math.min(bottom, r.top - 26);
      }
      set([top, bottom]);
    };
    const observer = new ResizeObserver(measure);
    rows.forEach((row) => observer.observe(row));
    window.addEventListener("resize", measure);
    measure();
    const settled = setTimeout(measure, 220);
    return () => {
      clearTimeout(settled);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [
    s.tools,
    s.ready,
    s.panel,
    s.dockTop,
    s.id,
    s.compare,
    s.edges.bottom,
    s.message,
  ]);
  return band;
}
function Overlay({ s }) {
  const [top, bottom] = useFreeBand(s);
  if (
    !s.tools ||
    !s.ready ||
    s.compare ||
    !s.rect ||
    !s.target ||
    s.target.selector !==
      s.items.find((x) => x.selector === s.target.selector)?.selector
  )
    return null;
  const r = s.rect;
  const x = r.x + (s.wide ? Math.max(0, (innerWidth - 390) / 2) : 0);
  const y = r.y,
    w = r.width,
    h = r.height,
    cy = Math.min(
      bottom,
      Math.max(
        top,
        innerWidth < 800 && s.target.role !== "page" ? y - 20 : y + h / 2,
      ),
    );
  const box = { left: x - 3, top: y - 3, width: w + 6, height: h + 6 };
  const which = s.group.findIndex((v) => v.id === s.id);
  if (s.panel === "notes" && s.point)
    return (
      <div
        className="nl-pin"
        style={{ left: x + s.point.x * w, top: y + s.point.y * h }}
      >
        <MessageCircle size={17} />
      </div>
    );
  if (s.panel !== "preview" || s.mode !== "browse") return null;
  return (
    <>
      {s.target.role !== "page" && (
        <div className="nl-outline" style={box}>
          <span>
            {s.target.label} {which >= 0 ? " · " + "ABCDEFGH"[which] : ""}
          </span>
        </div>
      )}
      {s.group.length > 0 && (
        <>
          <button
            className="nl-flip"
            aria-label="上一版"
            style={{ left: Math.max(6, x - 47), top: cy }}
            onClick={() => s.flip(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            className="nl-flip"
            aria-label="下一版"
            style={{ left: Math.min(innerWidth - 42, x + w + 11), top: cy }}
            onClick={() => s.flip(1)}
          >
            <ChevronRight />
          </button>
        </>
      )}
    </>
  );
}
function Choice({ s, d, i, active }) {
  const motion = d.interactions?.at(-1);
  const q = s.quality[d.id];
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    if (active)
      ref.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);
  const Glyph = motion?.id.startsWith("button/")
    ? Pointer
    : motion?.id.startsWith("tabs/")
      ? Keyboard
      : motion?.id.startsWith("data-list/")
        ? ListFilter
        : ScanLine;
  return (
    <button
      title={
        q?.issues?.length
          ? q.issues.join("、")
          : motion?.hint || d.reason || d.name
      }
      aria-pressed={active}
      aria-label={"候选 " + "ABCDEFGH"[i] + " " + d.name}
      onClick={() => s.choose(d.id)}
      style={{ "--order": i }}
      data-rejected={!!q?.issues?.length}
      ref={ref}
    >
      <span>{"ABCDEFGH"[i]}</span>
      <b>{d.name}</b>
      <Glyph size={13} />
    </button>
  );
}
function Versions({ s }) {
  const compact = s.panel === "preview" && s.group.length > 0;
  if (!s.ready || !s.tools || !compact || s.compare || s.review) return null;
  const v = s.version,
    index = s.group.findIndex((x) => x.id === s.id),
    basis = s.start;
  const favorite = s.state.favorites.includes(s.id);
  const quality = s.quality[v.id];
  const info =
    quality && !quality.issues.length
      ? "实测 " + quality.tested + " 处 · 待看 " + quality.unknown + " 处"
      : s.target?.label;
  return (
    <div
      className="nl-mini nl-deck"
      key={s.group[0].batch}
      style={
        s.dockTop && s.edges.bottom && innerWidth >= 800
          ? { bottom: s.edges.bottom + 12 }
          : undefined
      }
      role="group"
      aria-label="切换候选"
    >
      <div className="nl-now">
        <small title={info}>
          {[info, v.id !== "original" && number(v)].filter(Boolean).join(" · ")}
        </small>
        <strong>{v.name}</strong>
        {v.interactions?.length > 0 && (
          <small
            className="nl-motion-hint"
            title={v.interactions.map((x) => x.hint).join(" · ")}
          >
            {v.interactions.at(-1).name} · {v.interactions.at(-1).hint}
          </small>
        )}
      </div>
      <div className="nl-mini-btns">
        <button
          aria-pressed={s.id === basis?.id}
          onClick={() => s.select(basis?.id || "original")}
        >
          {basis?.id === "original" ? "原版" : "起点"}
        </button>
        {s.group.map((d, i) => (
          <Choice key={d.id} s={s} d={d} i={i} active={i === index} />
        ))}
      </div>
      <div className="nl-line">
        {!v.legacy && v.id !== "original" && (
          <Icon
            label={favorite ? "取消收藏" : "收藏此版"}
            icon={Heart}
            className={favorite ? "nl-liked" : ""}
            onClick={() => s.run("favorite", { id: s.id })}
          />
        )}
        {!v.legacy &&
          ["local", "codex"].includes(s.group[0].source) &&
          s.target && (
            <Icon
              icon={Shuffle}
              label="换一组 · 沿用起点"
              disabled={s.status || s.busy}
              onClick={() =>
                s.draw("draw", {
                  parent: basis?.id || "original",
                  source: s.group[0].source,
                  count: s.group.length,
                  exclude: s.group[0].batch,
                })
              }
            />
          )}
        {!v.legacy && v.id !== "original" && (
          <Icon
            label="以这版为起点用 Codex 精修"
            icon={Sparkles}
            onClick={() => {
              s.from("codex");
              s.setPanel("draw");
            }}
          />
        )}
        <Icon
          label="设计设置"
          icon={SlidersHorizontal}
          onClick={() => s.setPanel("draw")}
        />
        {!v.legacy && v.id !== "original" && (
          <button
            className="nl-keep"
            disabled={!!s.conflict || s.busy || s.seen !== v.id}
            onClick={s.adopt}
          >
            <Check size={15} />
            {s.state.base === s.id ? "已留用" : "留用这版"}
          </button>
        )}
      </div>
    </div>
  );
}

function Dock({ s }) {
  if (!s.tools)
    return (
      <div className="nl-invite">
        <a aria-label="项目库" href="/workbench/projects/">
          <img src="/workbench/mark.png" alt="UI Lab" />
        </a>
        <button onClick={s.toggle}>
          打开设计工具{" "}
          {s.version.id !== "original" && <span>{number(s.version)}</span>}{" "}
          <kbd>⌥ A</kbd>
        </button>
      </div>
    );
  const picking = s.mode === "pick";
  if (s.compare)
    return (
      <div className="nl-dock">
        <button onClick={() => s.setCompare("")}>
          <ChevronLeft />
          退出对比
        </button>
        <span>同宽比较</span>
        <select
          aria-label="对照版本"
          value={s.compare}
          onChange={(e) => s.setCompare(e.target.value)}
        >
          <option value="original">原版</option>
          {s.state.versions.map((v) => (
            <option key={v.id} value={v.id}>
              {number(v)} · {v.name}
            </option>
          ))}
        </select>
        {innerWidth > 799 && (
          <button onClick={() => s.narrow(!s.wide)}>
            {s.wide ? "桌面" : "窄屏"}
          </button>
        )}
      </div>
    );
  return (
    <nav
      className="nl-dock"
      style={
        !s.dockTop && s.edges.bottom && innerWidth >= 800 && innerHeight >= 820
          ? { bottom: s.edges.bottom + 12 }
          : undefined
      }
      aria-label="页面设计工具"
    >
      <a
        aria-label="项目库"
        title={s.project.name + " · 项目库"}
        href="/workbench/projects/"
      >
        <img src="/workbench/mark.png" alt="UI Lab" />
      </a>
      <span className="nl-divider" />
      {!s.review && (
        <>
          <button aria-pressed={picking} onClick={() => s.modeTo("pick")}>
            <MousePointer2 />
            选部件
          </button>
          <button
            aria-pressed={s.target?.role === "page" && s.panel === "draw"}
            disabled={!s.items.length}
            onClick={() =>
              s.selectTarget(s.items.find((t) => t.role === "page"))
            }
          >
            <PanelTop />
            整页
          </button>
          <button
            aria-pressed={s.panel === "draw"}
            onClick={() =>
              s.target
                ? s.reveal("draw")
                : s.selectTarget(s.items.find((t) => t.role === "page"))
            }
            title="Alt+D"
          >
            <Dices />
            抽卡
          </button>
        </>
      )}
      <button
        aria-pressed={s.panel === "notes" || s.mode === "comment"}
        onClick={() =>
          s.mode === "comment" ? s.reveal("notes") : s.modeTo("comment")
        }
      >
        <MessageCircle />
        批注{s.comments.length > 0 && " " + s.comments.length}
        {s.peers.length > 0 && <sup title="同看人数">+{s.peers.length}</sup>}
      </button>
      {!s.review && (
        <button
          aria-pressed={s.panel === "history"}
          onClick={() => s.reveal("history")}
        >
          <History />
          {number(s.version)}
        </button>
      )}
      {!s.review && (
        <>
          <Icon
            label="并排比较"
            icon={ArrowLeftRight}
            disabled={s.version.id === "original" && !s.state.versions.length}
            onClick={() => {
              s.setMode("browse");
              s.setCompare(
                s.id === "original"
                  ? s.state.versions[0].id
                  : s.version.parent || "original",
              );
            }}
          />
          <button
            className="nl-dark"
            aria-pressed={s.panel === "apply"}
            onClick={() => s.reveal("apply")}
          >
            <ClipboardCheck />
            应用
          </button>
        </>
      )}
      {s.paused && (
        <Icon label="继续播放" icon={Play} onClick={() => s.pause(false)} />
      )}
      <Icon
        label={s.dockTop ? "工具栏移到底部" : "工具栏移到顶部"}
        icon={ArrowUpDown}
        onClick={() => s.dock(!s.dockTop)}
      />
      {!s.review && (
        <Icon
          label="更多工具"
          icon={Ellipsis}
          aria-pressed={s.panel === "more"}
          onClick={() => s.reveal("more")}
        />
      )}
      <span className="nl-divider" />
      <button onClick={s.toggle} title="收起工具 Alt+A" aria-label="收起工具">
        <ChevronDown />
      </button>
    </nav>
  );
}
function Notice({ s }) {
  const [age, tick] = useState(Date.now());
  useEffect(() => {
    if (s.status) {
      const timer = setInterval(() => tick(Date.now()), 1000);
      return () => clearInterval(timer);
    }
  }, [s.status]);
  const hint = {
    pick: "点选网页部件，或从工具栏选择整页",
    region: "框住完整部件，松手选取",
    comment: "点击要批注的位置",
  }[s.mode];
  if (s.error)
    return (
      <div role="alert" className="nl-notice bad">
        {s.error}
        <Icon icon={X} label="关闭提示" onClick={() => s.alert("")} />
      </div>
    );
  if (s.tools && s.conflict)
    return (
      <div className="nl-notice bad" role="alert">
        {s.conflict}
        <button
          onClick={() => {
            s.choose(s.version.parent);
            s.setPanel("preview");
          }}
        >
          回到起点
        </button>
      </div>
    );
  if (s.status && !s.review)
    return (
      <div className="nl-notice nl-generating" role="status">
        <LoaderCircle className="nl-spin" size={15} />
        {s.job.phase} ·{" "}
        {Math.max(0, Math.round((age - Date.parse(s.job.created)) / 1000))}s
        <button onClick={() => s.run("cancel", { id: s.job.id })}>取消</button>
      </div>
    );
  if (
    s.tools &&
    !s.review &&
    s.job &&
    ["failed", "interrupted", "cancelled"].includes(s.job.status) &&
    s.panel === "draw"
  )
    return (
      <div className="nl-notice" role="status">
        {s.job.phase}
        <button onClick={() => s.run("retry", { id: s.job.id })}>重试</button>
      </div>
    );
  if (s.tools && s.offRoute)
    return (
      <div className="nl-notice">
        网页已跳转
        <button onClick={() => location.reload()}>回到登记页面</button>
      </div>
    );
  if (s.message || hint)
    return (
      <div role="status" className="nl-notice">
        {s.message || hint}
        {s.mode === "comment" && !s.message && (
          <button onClick={() => s.reveal("notes")}>查看批注</button>
        )}
      </div>
    );
  return null;
}
export function NextStudio({ pid }) {
  const s = useBoard(pid);
  const [delayed, delay] = useState(false);
  useEffect(() => {
    if (s.ready) return;
    const t = setTimeout(() => delay(true), 2300);
    return () => clearTimeout(t);
  }, [s.ready]);
  if (!s.project)
    return (
      <div style={{ padding: 30 }}>
        {s.error || "读取项目…"}　<a href="/workbench/projects/">返回项目库</a>
      </div>
    );
  return (
    <div
      data-presented={s.seen}
      className={
        "next-lab" +
        (s.dockTop ? " dock-above" : "") +
        (s.panel === "preview" ? " nl-preview" : "")
      }
    >
      <Viewport s={s} />
      {s.status && s.tools && !s.review && (
        <div aria-hidden className="nl-progress" />
      )}
      {!s.ready && (
        <div className="nl-wait">
          <img src="/workbench/mark.png" alt="UI Lab" />
          <h2>{s.project.name}</h2>
          {delayed ? (
            <>
              <p>还没有连接到可操作的预览。</p>
              <button
                className="nl-black"
                disabled={s.busy}
                onClick={() =>
                  s.project.kind === "sheet"
                    ? location.reload()
                    : s.run("start")
                }
              >
                {s.busy
                  ? "正在启动…"
                  : s.project.kind === "sheet"
                    ? "重新加载"
                    : "启动已登记的 Next.js 项目"}
              </button>
            </>
          ) : (
            <p>正在打开网页…</p>
          )}
          <a href="/workbench/projects/">返回项目库</a>
        </div>
      )}
      {!s.dialog && <Overlay s={s} />}
      {s.ready && !s.dialog && <Dock s={s} />}
      {s.tools && !s.dialog && <Panel s={s} />}
      {!s.dialog && <Versions s={s} />}
      <Notice s={s} />
    </div>
  );
}
