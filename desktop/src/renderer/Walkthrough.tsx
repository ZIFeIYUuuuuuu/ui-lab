import { useEffect, useRef, useState, type PointerEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUp,
  MessageCircle,
  MousePointer2,
  X,
  LockKeyhole,
} from "lucide-react";
import {
  absolute,
  anchor,
  hit,
  type Pin,
  type Point,
  type CanvasData,
  type NotesAction,
} from "../shared/notes";
import "./walkthrough.css";

type Surface = CanvasData & { image?: string };
declare global {
  interface Window {
    reviewLayer?: {
      region: (rect: unknown) => void;
      send: (a: NotesAction) => void;
      submit: (a: NotesAction) => Promise<boolean>;
      subscribe: (callback: (state: Surface) => void) => void;
    };
  }
}
const pct = (n: number) => n * 100 + "%";
const layer = window.reviewLayer;
const owner = !!layer;
function Mark({ pin, data }: { pin: Pin; data: Surface }) {
  const p = absolute(data.frame, pin);
  if (!p || pin.kind === "point") return null;
  const sx = p.x * 1000,
    sy = p.y * 1000,
    dx = p.dx * 1000,
    dy = p.dy * 1000;
  return pin.kind === "box" ? (
    <div
      className="box"
      style={{
        left: pct(Math.min(p.x, p.x + p.dx)),
        top: pct(Math.min(p.y, p.y + p.dy)),
        width: pct(Math.abs(p.dx)),
        height: pct(Math.abs(p.dy)),
      }}
    />
  ) : (
    <svg className="arrow" viewBox="0 0 1000 1000" preserveAspectRatio="none">
      <line
        x1={sx}
        y1={sy}
        x2={sx + dx}
        y2={sy + dy}
        markerEnd="url(#head)"
        stroke="#6042df"
        strokeWidth="3"
      />
    </svg>
  );
}
type Send = (action: NotesAction) => Promise<void>;
function Sheet({
  data,
  send,
  who,
  selected,
  focus,
}: {
  data: Surface;
  send: Send;
  who: string;
  selected?: string;
  focus: (s: string) => void;
}) {
  const { frame } = data;
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<Point | null>(null),
    last = useRef(0);
  const [draft, setDraft] = useState<Pin>();
  const [shape, setShape] = useState<Pin>();
  const [hover, setHover] = useState<Point>();
  const [text, setText] = useState("");
  const [failure, fail] = useState("");
  const [sending, busy] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const post = data.posts.find((p) => p.id === selected);
  const open = draft ?? post?.pin;
  const pos = open && absolute(frame, open);
  const visible = pos && pos.x >= 0 && pos.y >= 0 && pos.x <= 1 && pos.y <= 1;
  function reset() {
    setDraft(undefined);
    setText("");
    fail("");
    focus("");
  }
  useEffect(() => {
    if (open) input.current?.focus();
  }, [draft, post?.id]);
  useEffect(() => {
    setText("");
    fail("");
    setDraft(undefined);
    focus("");
  }, [data.move, data.tool]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (owner && event.altKey && event.code === "KeyP" && !open) {
        event.preventDefault();
        void send({ op: "pause" });
        return;
      }
      if (event.key === "Escape") {
        if (open) reset();
        else if (data.move) void send({ op: "cancelMove" });
        else if (owner) void send({ op: "leave" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  function point(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    };
  }
  const submit = async () => {
    if (sending || !text.trim()) return;
    fail("");
    busy(true);
    try {
      if (draft) await send({ op: "add", pin: draft, text });
      else if (post) await send({ op: "reply", id: post.id, text });
      setText("");
      setDraft(undefined);
    } catch {
      fail("发送失败，请刷新连接或检查文字后重试");
    } finally {
      busy(false);
    }
  };
  const chosen = data.active && data.posts.find((p) => p.id === data.active);
  const target =
    hover && !open
      ? hit(frame, hover)
      : chosen
        ? frame.spots.find((s) => s.id === chosen.pin.target)
        : undefined;
  const [size, resize] = useState([innerWidth, innerHeight] as const);
  useEffect(() => {
    const observer = new ResizeObserver(([r]) => {
      if (r) resize([r.contentRect.width, r.contentRect.height]);
    });
    observer.observe(board.current!);
    return () => observer.disconnect();
  }, []);
  const [width, height] = size;
  const positions: Point[] = [];
  return (
    <div
      className="sheet"
      ref={board}
      style={owner ? {} : { aspectRatio: frame.width + "/" + frame.height }}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        if (open) {
          if (!text.trim()) reset();
          else input.current?.focus();
          return;
        }
        const p = point(e);
        drag.current = p;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const p = point(e);
        setHover(p);
        if (drag.current) setShape(anchor(frame, drag.current, p, data.tool));
        if (Date.now() - last.current > 75) {
          last.current = Date.now();
          void send({ op: "pointer", pin: anchor(frame, p, p, "point") }).catch(
            () => {},
          );
        }
      }}
      onPointerLeave={() => {
        setHover(undefined);
        void send({ op: "pointer" }).catch(() => {});
      }}
      onPointerCancel={() => {
        drag.current = null;
        setShape(undefined);
      }}
      onPointerUp={(e) => {
        const a = drag.current;
        if (!a) return;
        drag.current = null;
        setShape(undefined);
        const b = point(e),
          pin = anchor(frame, a, b, data.tool);
        if (!pin) return;
        if (data.move) {
          void send({ op: "relocate", id: data.move, pin });
          return;
        }
        if (
          data.tool !== "point" &&
          Math.hypot((a.x - b.x) * width, (a.y - b.y) * height) < 5
        )
          return;
        setDraft(pin);
        setText("");
        fail("");
      }}
      onWheel={(e) => {
        if (owner && !data.paused && !open) {
          const r = e.currentTarget.getBoundingClientRect();
          void send({
            op: "wheel",
            dy: Math.max(-2000, Math.min(2000, e.deltaY)),
            x: (e.clientX - r.left) / r.width,
            y: (e.clientY - r.top) / r.height,
          });
        }
      }}
    >
      {data.image && (
        <img
          src={data.image}
          className="still"
          draggable={false}
          alt="主持人定格的脱敏网页"
        />
      )}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <marker
            id="head"
            markerUnits="strokeWidth"
            orient="auto"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill="#6042df" />
          </marker>
        </defs>
      </svg>
      {target && target.id !== "@page" && target.w * target.h < 0.65 && (
        <div
          className="halo"
          style={{
            left: pct(target.x),
            top: pct(target.y),
            width: pct(target.w),
            height: pct(target.h),
          }}
        />
      )}
      {!data.hidden &&
        data.posts.map((p) => {
          const xy = absolute(frame, p.pin);
          if (!xy || xy.x < 0 || xy.x > 1 || xy.y < 0 || xy.y > 1) return null;
          let x = Math.min(width - 30, Math.max(2, xy.x * width)),
            y = Math.min(height - 30, Math.max(2, xy.y * height));
          for (
            let i = 0;
            i < 10 && positions.some((p) => Math.hypot(p.x - x, p.y - y) < 27);
            i++
          ) {
            x += 28;
            if (x > width - 29) {
              x = Math.max(1, x - 84);
              y = Math.min(height - 29, y + 30);
            }
          }
          positions.push({ x, y });
          return (
            <div key={p.id}>
              <Mark data={data} pin={p.pin} />
              <button
                type="button"
                className="pin"
                style={{ left: x, top: y }}
                aria-label={"评论 " + p.no}
                data-status={p.status}
                aria-pressed={p.id === data.active || p.id === selected}
                title={p.author + " · " + p.text}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  setDraft(undefined);
                  setText("");
                  focus(p.id);
                }}
              >
                {p.no}
              </button>
            </div>
          );
        })}
      {data.members
        .filter((member) => member.id !== who && member.cursor)
        .map((m) => {
          const xy = absolute(frame, m.cursor!);
          return xy ? (
            <div
              key={m.id}
              className="peer"
              data-edge={xy.x > 0.78}
              style={{ left: pct(xy.x), top: pct(xy.y), color: m.color }}
            >
              <MousePointer2 fill="currentColor" stroke="white" />
              <b style={{ background: m.color }}>{m.name}</b>
            </div>
          ) : null;
        })}
      {(shape || draft) && <Mark data={data} pin={(shape ?? draft)!} />}
      {draft && pos && (
        <div className="pin new" style={{ left: pct(pos.x), top: pct(pos.y) }}>
          +
        </div>
      )}
      {open && visible && (
        <form
          className="composer"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
          style={{
            left: Math.max(
              6,
              Math.min(
                width - 300,
                pos.x * width + (pos.x * width > width - 320 ? -304 : 31),
              ),
            ),
            top: Math.max(
              6,
              Math.min(height - (post ? 310 : 186), pos.y * height - 14),
            ),
          }}
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div className="line">
            <b>{draft ? "新评论" : "#" + post!.no + "　" + post!.status}</b>
            <button type="button" aria-label="关闭评论框" onClick={reset}>
              <X size={16} />
            </button>
          </div>
          {post && !draft && (
            <div className="talk">
              <p>
                <b>{post.author}</b> {post.text}
              </p>
              {post.replies.map((r, i) => (
                <p key={i}>
                  <b>{r.author}</b> {r.text}
                </p>
              ))}
            </div>
          )}
          <textarea
            ref={input}
            aria-label={draft ? "原位评论" : "原位回复"}
            placeholder={draft ? "这里需要怎么调整？" : "回复这条评论…"}
            maxLength={800}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (
                (e.metaKey || e.ctrlKey) &&
                e.key === "Enter" &&
                !e.nativeEvent.isComposing
              )
                void submit();
            }}
          />
          {failure && <small>{failure}</small>}
          <div className="line">
            <small>⌘ ↵ 发送</small>
            <button type="submit" disabled={sending || !text.trim()}>
              {draft ? "发送评论" : "发送回复"} <ArrowUp size={14} />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
function Local() {
  const [data, setData] = useState<Surface>();
  const [selected, focus] = useState("");
  useEffect(
    () =>
      layer!.subscribe((next) =>
        setData((prev) => ({
          ...next,
          image: next.paused ? (next.image ?? prev?.image) : undefined,
        })),
      ),
    [],
  );
  if (!data) return null;
  return (
    <Sheet
      key={data.key}
      data={data}
      who="owner"
      send={async (a) => {
        if (a.op === "add" || a.op === "reply") {
          if (!(await layer!.submit(a))) throw Error("评论未保存");
        } else layer!.send(a);
      }}
      selected={selected}
      focus={(id) => {
        focus(id);
        if (id) layer!.send({ op: "focus", id });
      }}
    />
  );
}
const id = owner
  ? "owner"
  : sessionStorage.getItem("ui-member") || crypto.randomUUID();
if (!owner) sessionStorage.setItem("ui-member", id);
function Visitor() {
  const [name, rename] = useState(
    sessionStorage.getItem("ui-nickname") || "访客 " + id.slice(0, 4),
  );
  const [selected, focus] = useState("");
  const [tool, change] = useState<Pin["kind"]>("point");
  const [data, setData] = useState<Surface>();
  const [problem, error] = useState("");
  const [closed, close] = useState(false);
  const epoch = useRef(-1),
    seq = useRef(0),
    applied = useRef(0);
  const pointer = useRef<FeedbackPointer | undefined>(undefined);
  async function request(action?: NotesAction) {
    const n = ++seq.current;
    const response = await fetch("/room", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-ui-review": location.hash.slice(1),
      },
      body: JSON.stringify({
        id,
        name: name.trim() || "访客",
        epoch: epoch.current,
        action,
      }),
    });
    if (!response.ok) {
      if (response.status === 403) {
        close(true);
        setData(undefined);
      }
      throw Error("评审不可用");
    }
    const next = (await response.json()) as Surface;
    if (n < applied.current) return;
    applied.current = n;
    epoch.current = next.epoch;
    setData((old) => ({ ...next, image: next.image ?? old?.image }));
    error("");
  }
  useEffect(() => {
    let live = true,
      timer = 0;
    async function poll() {
      try {
        await request(pointer.current);
        pointer.current = undefined;
      } catch {
        error("连接中断 · 检查链接是否已撤销");
        setData(undefined);
        epoch.current = -1;
      }
      if (live) timer = window.setTimeout(poll, 350);
    }
    if (!closed) void poll();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [name, closed]);
  if (closed || !data)
    return (
      <div className="joining">
        {closed ? "链接已失效，请向主持人重新申请" : problem || "正在加入评审…"}
      </div>
    );
  return (
    <div className="guest">
      <header>
        <strong>UI Lab</strong>
        <span>{data.version} · 访客评审</span>
        <small>{problem || data.members.length + " 人在线"}</small>
        <input
          aria-label="评审昵称"
          value={name}
          maxLength={20}
          onChange={(e) => {
            rename(e.target.value);
            sessionStorage.setItem("ui-nickname", e.target.value);
          }}
        />
      </header>
      <main>
        <div className="main">
          <div className="tools">
            {(["point", "box", "arrow"] as const).map((v, i) => (
              <button
                key={v}
                aria-pressed={tool === v}
                onClick={() => change(v)}
              >
                {["评论", "框选", "箭头"][i]}
              </button>
            ))}
            <span>点选画面留下意见</span>
          </div>
          <Sheet
            data={{ ...data, tool, active: selected }}
            send={async (a) => {
              if (a.op === "pointer") {
                pointer.current = a;
                return;
              }
              await request(a);
            }}
            who={id}
            selected={selected}
            focus={focus}
          />
        </div>
        <aside>
          <h3>
            <MessageCircle size={17} />
            讨论 · {data.posts.length}
          </h3>
          <div className="people">
            {data.members.map((m) => (
              <span key={m.id} style={{ color: m.color }}>
                {m.name}
              </span>
            ))}
          </div>
          {data.posts.map((p) => (
            <button
              key={p.id}
              className="thread"
              onClick={() => focus(p.id)}
              aria-pressed={selected === p.id}
            >
              <small>
                #{p.no}　{p.author} · {p.status}
              </small>
              <b>{p.text}</b>
              {p.replies.map((r, i) => (
                <span key={i}>
                  {r.author}　{r.text}
                </span>
              ))}
            </button>
          ))}
          <p>
            <LockKeyhole size={13} /> 本次分享为脱敏定格画面，仅可评论和回复。
          </p>
        </aside>
      </main>
    </div>
  );
}
function FrameSelect() {
  const start = useRef<Point | null>(null);
  const [box, show] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  }>();
  const [failed, warn] = useState(false);
  useEffect(() => {
    function cancel(e: KeyboardEvent) {
      if (e.key === "Escape") layer!.region(null);
    }
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, []);
  function coords(e: PointerEvent<HTMLDivElement>) {
    const p = start.current!;
    const x = Math.min(innerWidth, Math.max(0, e.clientX)),
      y = Math.min(innerHeight, Math.max(0, e.clientY));
    return {
      x: Math.min(x, p.x),
      y: Math.min(y, p.y),
      width: Math.abs(x - p.x),
      height: Math.abs(y - p.y),
    };
  }
  return (
    <div
      className="area-select"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { x: e.clientX, y: e.clientY };
        warn(false);
      }}
      onPointerMove={(e) => {
        if (start.current) show(coords(e));
      }}
      onPointerCancel={() => layer!.region(null)}
      onPointerUp={(e) => {
        if (!start.current) return;
        const r = coords(e);
        start.current = null;
        if (r.width < 8 || r.height < 8) {
          warn(true);
          show(undefined);
          return;
        }
        layer!.region({
          x: r.x / innerWidth,
          y: r.y / innerHeight,
          width: r.width / innerWidth,
          height: r.height / innerHeight,
        });
      }}
    >
      {!box && (
        <b>
          {failed ? "请完整框住一个或多个部件" : "拖动框选网页区域"} · Esc 取消
        </b>
      )}
      {box && (
        <div
          style={{
            left: box.x,
            top: box.y,
            width: box.width,
            height: box.height,
          }}
        />
      )}
    </div>
  );
}
type FeedbackPointer = Extract<NotesAction, { op: "pointer" }>;
createRoot(document.getElementById("walkthrough")!).render(
  owner ? (
    location.search === "?area=select" ? (
      <FrameSelect />
    ) : (
      <Local />
    )
  ) : (
    <Visitor />
  ),
);
