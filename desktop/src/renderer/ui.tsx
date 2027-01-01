import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { createContext, useContext, useRef } from "react";
import type {
  Bootstrap,
  Bridge,
  Command,
  ThemeMode,
} from "../shared/contracts";

declare global {
  interface Window {
    workbench: Bridge;
  }
}
export type Tab =
  | "gallery"
  | "quality"
  | "mcp"
  | "knowledge"
  | "studio"
  | "design"
  | "library"
  | "diff"
  | "jobs"
  | "versions";
type Session = Bootstrap & {
  send: (command: Command) => void;
  tab: Tab;
  lookup: (id: string) => void;
  jump?: { id: string };
  open: (tab: Tab) => void;
  setExplorer: (page: "library" | "discover" | null) => void;
  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemeMode) => void;
  cycleTheme: () => void;
  paletteOpen: boolean;
  openPalette: () => void;
  closePalette: () => void;
};
export const Context = createContext<Session | null>(null);
export const useLab = () => {
  const context = useContext(Context);
  if (!context) throw Error("无法连接工作台");
  return context;
};
export function IconButton({
  icon: Glyph,
  label,
  pressed,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon;
  label: string;
  pressed?: boolean;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      title={label}
      aria-label={label}
      {...props}
      className={"icon-button " + (props.className ?? "")}
    >
      <Glyph size={16} strokeWidth={1.7} />
      {children}
    </button>
  );
}
export function Field({
  children,
  name,
}: {
  children: ReactNode;
  name: string;
}) {
  return (
    <label className="field">
      <span>{name}</span>
      {children}
    </label>
  );
}
export function badge(index: number) {
  return String.fromCharCode(65 + index);
}
export function elapsed(ms: number) {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  return seconds < 60
    ? seconds + "s"
    : Math.floor(seconds / 60) + "m " + (seconds % 60) + "s";
}
export function leaf(selector: string) {
  return selector.split(" > ").slice(-2).join(" › ");
}

// UI Lab · tabs/sliding-segmented. The parent owns selection, and a single
// translating surface follows even when another key interrupts the transition.
export function Rail({
  label,
  items,
  active,
  onSelect,
  className = "",
}: {
  label: string;
  items: {
    name: string;
    icon?: LucideIcon;
    short?: string;
    disabled?: boolean;
    title?: string;
  }[];
  active: number;
  onSelect: (i: number) => void;
  className?: string;
}) {
  const drag = useRef<{
    id: number;
    x: number;
    step: number;
    moving: boolean;
  } | null>(null);
  const skipClick = useRef(false);
  function release(event: React.PointerEvent<HTMLDivElement>, commit: boolean) {
    const data = drag.current;
    if (!data || data.id !== event.pointerId) return;
    drag.current = null;
    const root = event.currentTarget;
    delete root.dataset.drag;
    root.style.removeProperty("--position");
    if (!commit || !data.moving) return;
    skipClick.current = true;
    const buttons = Array.from(root.querySelectorAll("button"));
    const target = buttons.findIndex((b) => {
      const rect = b.getBoundingClientRect();
      return (
        event.clientX >= rect.left &&
        event.clientX < rect.right &&
        event.clientY >= rect.top &&
        event.clientY < rect.bottom
      );
    });
    if (target >= 0 && !items[target]?.disabled && target !== active) {
      buttons[target]?.focus({ preventScroll: true });
      onSelect(target);
    }
  }
  return (
    <div
      data-empty={active < 0}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        skipClick.current = false;
        const trigger = (e.target as Element).closest("button");
        if (!trigger || trigger.getAttribute("aria-pressed") !== "true") return;
        const step = trigger.getBoundingClientRect().width;
        drag.current = { id: e.pointerId, x: e.clientX, step, moving: false };
        trigger.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const data = drag.current;
        if (!data || data.id !== e.pointerId) return;
        const dx = e.clientX - data.x;
        if (!data.moving && Math.abs(dx) < 5) return;
        data.moving = true;
        // Keep the moving surface local; commit one selection only on release.
        const position = Math.max(
          0,
          Math.min(items.length - 1, active + dx / data.step),
        );
        e.currentTarget.dataset.drag = "true";
        e.currentTarget.style.setProperty("--position", String(position));
      }}
      onPointerUp={(e) => release(e, true)}
      onPointerCancel={(e) => release(e, false)}
      onLostPointerCapture={(e) => release(e, false)}
      onClickCapture={(e) => {
        if (skipClick.current && e.detail) {
          e.stopPropagation();
          skipClick.current = false;
        }
      }}
      className={"rail " + className}
      role="group"
      aria-label={label}
      style={
        { "--columns": items.length, "--index": active } as React.CSSProperties
      }
      onKeyDown={(e) => {
        if (
          !["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key) ||
          e.altKey ||
          e.metaKey ||
          e.ctrlKey
        )
          return;
        e.preventDefault();
        const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
        const enabled = buttons.filter((element) => !element.disabled);
        const pos = enabled.indexOf(e.target as HTMLButtonElement);
        if (pos < 0) return;
        const next =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? enabled.length - 1
              : (pos + (e.key === "ArrowRight" ? 1 : -1) + enabled.length) %
                enabled.length;
        const item = enabled[next];
        if (item) {
          item.focus();
          onSelect(buttons.indexOf(item));
        }
      }}
    >
      {items.map(({ name, short, icon: Icon, disabled, title }, i) => (
        <button
          type="button"
          key={name}
          aria-pressed={active === i}
          disabled={disabled}
          tabIndex={active === i || items[active]?.disabled ? 0 : -1}
          title={title}
          aria-label={name}
          onClick={() => onSelect(i)}
        >
          {Icon && <Icon />}
          {short ?? name}
        </button>
      ))}
    </div>
  );
}
