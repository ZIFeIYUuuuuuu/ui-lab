"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Layers2, ListFilter, MapPin, Plus, X } from "lucide-react";
import styles from "./samples.module.css";

export type Variant = "A" | "B";
const modes = ["标注", "图层", "导出"];
const modeIcons = [MapPin, Layers2, ArrowUpRight];

export function SharedHoverFill({ variant }: { variant: Variant }) {
  const group = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [hovered, setHovered] = useState<number>();
  const [focused, setFocused] = useState<number>();
  const [selected, setSelected] = useState(0);
  const [input, setInput] = useState<"pointer" | "focus">("focus");
  const [bounds, setBounds] = useState<{ x: number; width: number }>();
  const target = input === "pointer" ? hovered ?? focused : focused ?? hovered;

  useLayoutEffect(() => {
    const row = group.current;
    if (target === undefined || !row) return;
    const button = buttons.current[target];
    if (!button) return;
    const measure = () => setBounds({ x: button.offsetLeft, width: button.offsetWidth });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    observer.observe(button);
    return () => observer.disconnect();
  }, [target]);

  return <section className={styles.shared} aria-label="排版工作区">
    <p className={styles.label}>排版工作区</p>
    <div className={styles.modeRow} ref={group} onPointerLeave={() => setHovered(undefined)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(undefined); }}>
      {variant === "B" && <span aria-hidden="true" data-shared-highlight data-visible={target !== undefined}
        className={styles.sharedHighlight} style={{ "--x": `${bounds?.x ?? 0}px`, "--width": `${bounds?.width ?? 0}px` } as CSSProperties} />}
      {modes.map((mode, index) => {
        const Icon = modeIcons[index];
        return <button key={mode} type="button" ref={(node) => { buttons.current[index] = node; }}
          data-previewed={variant === "A" && target === index}
          onPointerEnter={(event) => {
            if (event.pointerType !== "touch") { setHovered(index); setInput("pointer"); }
          }}
          onFocus={() => { setFocused(index); setInput("focus"); }} onClick={() => setSelected(index)} aria-pressed={selected === index}>
          <Icon size={16} aria-hidden="true" />{mode}
        </button>;
      })}
    </div>
    <p className={styles.readout} role="status">当前工具 · {modes[selected]}</p>
  </section>;
}

export function OriginPopover({ variant }: { variant: Variant }) {
  const stage = useRef<HTMLElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const panelId = useId();
  const [active, setActive] = useState<number>();
  const [last, setLast] = useState(0);
  const [choice, setChoice] = useState("等宽画布");
  const open = active !== undefined;
  const names = ["画布", "对齐"];
  const options = last === 0 ? ["等宽画布", "自适应画布"] : ["左侧对齐", "居中对齐"];
  useEffect(() => {
    if (active === undefined) return;
    function close(event: PointerEvent) {
      if (!stage.current?.contains(event.target as Node)) setActive(undefined);
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [active]);
  return <section ref={stage} className={styles.popoverStage} aria-label="校样设置"
    onKeyDown={(event) => {
      if (event.key === "Escape" && active !== undefined) {
        event.preventDefault();
        setActive(undefined);
        triggers.current[active]?.focus();
      }
    }}>
    <div className={styles.popoverButtons}>
      {names.map((name, index) => <button key={name} ref={(node) => { triggers.current[index] = node; }}
        type="button" aria-controls={panelId} aria-expanded={active === index} onClick={() => { setLast(index); setActive(active === index ? undefined : index); }}>{name}</button>)}
    </div>
    <div id={panelId} role="group" data-origin-popover data-open={open} data-side={last === 0 ? "left" : "right"} data-anchored={variant === "B"}
      inert={!open} aria-hidden={open ? undefined : true} className={styles.originPopover} aria-label={`${names[last]}选项`}>
      {options.map((option) => <button type="button" key={option} onClick={() => {
        setChoice(option); setActive(undefined); triggers.current[last]?.focus();
      }}>{option}</button>)}
    </div>
    <p className={styles.readout} role="status">校样 · {choice}</p>
  </section>;
}

type Draft = { id: number; label: string; removing?: boolean };
const draftNames = ["封面", "正文", "色板", "备注", "导出校样", "审阅"];
export function AsymmetricList({ variant }: { variant: Variant }) {
  const sequence = useRef(3);
  const add = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [drafts, setDrafts] = useState<Draft[]>(draftNames.slice(0, 3).map((label, id) => ({ id, label })));
  const visible = drafts.filter(({ removing }) => !removing);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const forgetExiting = () => { if (preference.matches) setDrafts((items) => items.filter(({ removing }) => !removing)); };
    preference.addEventListener("change", forgetExiting);
    return () => preference.removeEventListener("change", forgetExiting);
  }, []);
  function remove(id: number) {
    const focused = document.activeElement instanceof HTMLElement && document.activeElement.dataset.draftId === String(id);
    const immediate = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (focused) {
      const next = [...(list.current?.querySelectorAll<HTMLButtonElement>("li[data-removing=false] button") ?? [])]
        .find((button) => button.dataset.draftId !== String(id));
      (next ?? add.current)?.focus();
    }
    setDrafts((items) => immediate ? items.filter((item) => item.id !== id)
      : items.map((item) => item.id === id ? { ...item, removing: true } : item));
  }
  return <section className={styles.draftStage} data-asymmetric={variant === "B"} aria-label="校样清单">
    <div className={styles.draftHeader}><p>校样清单</p>
      <button type="button" ref={add} disabled={visible.length >= 5} onClick={() => {
        const id = sequence.current++;
        setDrafts((items) => [...items, { id, label: draftNames[id % draftNames.length] }]);
      }}><Plus size={14} aria-hidden="true" />添加</button>
    </div>
    <ul ref={list} className={styles.draftList}>
      {drafts.map(({ id, label, removing }) => <li key={id} data-removing={Boolean(removing)} inert={removing}
        onAnimationEnd={(event) => {
          if (removing && event.currentTarget === event.target) setDrafts((items) => items.filter((item) => item.id !== id));
        }}>
        <div><span>{label}</span>
          <button type="button" data-draft-id={id} onClick={() => remove(id)} aria-label={`移除${label}`}><X size={14} aria-hidden="true" /></button>
        </div>
      </li>)}
    </ul>
    <p className={styles.readout} role="status">{visible.length} 项待校对</p>
  </section>;
}

export function AdaptiveEmpty({ variant }: { variant: Variant }) {
  const [mode, setMode] = useState<"first" | "results" | "filtered">("filtered");
  const [hasNotes, setHasNotes] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  useLayoutEffect(() => {
    if (moveFocus.current) {
      moveFocus.current = false;
      heading.current?.focus();
    }
  }, [mode]);
  const isEmpty = mode !== "results";
  const title = variant === "A" ? "暂无记录" : mode === "first" ? "写下第一条观察" : "没有符合筛选的观察";
  return <section className={styles.emptyStage} aria-label="观察记录">
    <div className={styles.draftHeader}><p>观察记录</p>
      <button type="button" onClick={() => setMode((value) => value === "filtered" ? (hasNotes ? "results" : "first") : "filtered")}
        aria-pressed={mode === "filtered"}><ListFilter size={14} aria-hidden="true" />只看待复核</button>
    </div>
    {isEmpty ? <div className={styles.emptyBody} data-adaptive={variant === "B"}>
      <h3 ref={heading} tabIndex={-1}>{title}</h3>
      {variant === "B" && <p>{mode === "first" ? "用一句话记录你注意到的交互。" : "已有记录都已归档。清除筛选后可再查看。"}</p>}
      <button type="button" onClick={() => { moveFocus.current = true; setHasNotes(true); setMode("results"); }}>
        {mode === "first" ? "创建观察" : "清除筛选"}
      </button>
    </div> : <div className={styles.emptyBody}>
      <h3 ref={heading} tabIndex={-1}>工具栏切换 · 已归档</h3>
      <button type="button" onClick={() => { moveFocus.current = true; setHasNotes(false); setMode("first"); }}>清空样例记录</button>
    </div>}
  </section>;
}

type Trigger = "pointer" | "keyboard";

export function PressHold({ variant }: { variant: Variant }) {
  const [phase, setPhase] = useState<"idle" | "confirm" | "holding" | "saved">("idle");
  const active = useRef<Trigger | null>(null);
  const timeout = useRef<number | undefined>(undefined);

  function stop() {
    window.clearTimeout(timeout.current);
    active.current = null;
    setPhase((current) => current === "holding" ? "idle" : current);
  }
  function start(trigger: Trigger) {
    if (variant !== "B" || active.current !== null || phase !== "idle") return;
    active.current = trigger;
    setPhase("holding");
    timeout.current = window.setTimeout(() => {
      active.current = null;
      setPhase("saved");
    }, 650);
  }

  useEffect(() => () => window.clearTimeout(timeout.current), []);
  return <section className={styles.pressStage} aria-label="保留校样">
    <p className={styles.label}>保留校样</p>
    <button type="button" data-hold={phase === "holding"} className={styles.holdButton}
      onClick={() => {
        if (variant === "A") setPhase((current) => current === "idle" ? "confirm" : "saved");
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary || variant === "A") return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start("pointer");
      }}
      onLostPointerCapture={stop}
      onKeyDown={(event) => {
        if (variant !== "B") return;
        if (event.key === "Escape" && active.current !== null) { event.preventDefault(); stop(); }
        if ([" ", "Enter"].includes(event.key)) {
          event.preventDefault();
          if (!event.repeat) start("keyboard");
        }
      }}
      onKeyUp={(event) => {
        if (variant === "B" && [" ", "Enter"].includes(event.key)) {
          event.preventDefault();
          stop();
        }
      }}
      onBlur={stop}
      disabled={phase === "saved" || (variant === "B" && phase === "confirm")}>
      {variant === "A" && phase === "confirm" ? "确认保留" : phase === "saved" ? "已保留" : variant === "A" ? "保留当前快照" : "长按保留快照"}
    </button>
    <p role="status" className={styles.readout}>{phase === "saved" ? "快照已保留" : phase === "confirm" ? "再次确认即可保留" : phase === "holding" ? "持续按住可确认" : "准备保存当前校样"}</p>
    {variant === "B" && phase !== "saved" && <button type="button" onClick={() => {
      if (phase === "confirm") setPhase("saved");
      else setPhase("confirm");
    }}>{phase === "confirm" ? "确认保留" : "改用两步确认"}</button>}
    {phase === "saved" && <button type="button" onClick={() => setPhase("idle")}>重新体验</button>}
  </section>;
}

export function LayeredToast({ variant }: { variant: Variant }) {
  const counter = useRef(2);
  const [toasts, setToasts] = useState([1]);
  const [expanded, setExpanded] = useState(false);
  const [last, setLast] = useState("校样已生成");
  const stack = variant === "B" && !expanded;
  return <section className={styles.toastStage} aria-label="校样消息">
    <div className={styles.draftHeader}>
      <p>校样消息</p>
      <button type="button" onClick={() => {
        const id = counter.current++;
        setToasts((current) => [...current, id].slice(-3));
        setLast(`收到校样 ${id}`);
      }}><Plus size={14} aria-hidden="true" />发送测试消息</button>
    </div>
    {variant === "B" && <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
      {expanded ? "折叠消息" : `展开 ${toasts.length} 条消息`}
    </button>}
    <ol className={styles.toastList} data-stack={stack}>
      {[...toasts].reverse().map((id, index) => <li key={id}
        aria-hidden={stack && index > 0 ? true : undefined} inert={stack && index > 0}
        style={{ "--depth": index } as CSSProperties}>
        <span>校样 {id} 已生成</span>
        <button type="button" aria-label={`关闭校样 ${id}`} onClick={() => {
          setToasts((current) => current.filter((item) => item !== id));
          setLast(`已关闭校样 ${id}`);
        }}><X size={14} aria-hidden="true" /></button>
      </li>)}
    </ol>
    <p role="status" className={styles.readout}>{last}</p>
  </section>;
}
