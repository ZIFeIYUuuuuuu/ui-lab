"use client";
import { isEnterKey, isImeCompositionKey } from "@/lib/ime-composition";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "@/components/moyag/icons";
import Check from "lucide-react/dist/esm/icons/check.js";
import { ChevronDown, Pencil, Plus, X } from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";

/**
 * A project/canvas option shown by the shared context switcher.
 *
 * The canvas and editing workspaces deliberately use the same small, drawn
 * menu instead of a transparent native <select>.  Keeping the option shape
 * here lets each workspace retain ownership of its data while sharing the
 * interaction and focus model.
 */
export interface ProjectContextOption {
  id: string;
  label: string;
  name?: string;
}

/**
 * The interaction contract used by both the infinite canvas and video
 * workbench project controls: one visible trigger, a click-away scrim, a
 * bounded option list, selected-state checkmark, and optional create action.
 */
export function ProjectContextSwitcher({
  options,
  currentId,
  currentLabel,
  onSwitch,
  onNew,
  busy = false,
  onOpenChange,
  ariaLabel = "切换项目",
  busyMessage = "生成进行中，暂不可切换/新建",
  newLabel = "新建项目",
  onRename,
  renameLabel = "重命名",
}: {
  options: readonly ProjectContextOption[];
  currentId: string;
  currentLabel?: string;
  onSwitch: (id: string) => void;
  onNew?: () => void;
  busy?: boolean;
  /** Keep a surrounding auto-hide header expanded while the menu is open. */
  onOpenChange?: (open: boolean) => void;
  ariaLabel?: string;
  busyMessage?: string;
  newLabel?: string;
  onRename?: (id: string, name: string) => Promise<void> | void;
  renameLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: Event) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setOpen(false);
    };
    const dismissEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      containerRef.current?.querySelector<HTMLButtonElement>("[aria-haspopup=menu]")?.focus();
    };
    document.addEventListener("pointerdown", dismissOutside, true);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", dismissEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside, true);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", dismissEscape);
    };
  }, [open]);
  const [editing, setEditing] = useState(false);
  const [renameDraft, setRenameDraft] = useState("");
  const [renameBusy, setRenameBusy] = useState(false);
  const [renameError, setRenameError] = useState<string | null>(null);
  useEffect(() => {
    onOpenChange?.(open);
    return () => onOpenChange?.(false);
  }, [open, onOpenChange]);

  const selected = options.find((option) => option.id === currentId);
  const label = currentLabel || selected?.label || "当前项目";

  const beginRename = () => {
    setRenameDraft(selected?.name || selected?.label || "");
    setRenameError(null);
    setEditing(true);
  };

  const commitRename = async () => {
    const name = renameDraft.trim();
    if (!onRename || !name || name === (selected?.name || selected?.label)) {
      setEditing(false);
      return;
    }
    setRenameBusy(true);
    setRenameError(null);
    try {
      await onRename(currentId, name);
      setEditing(false);
      setOpen(false);
    } catch (error) {
      setRenameError(error instanceof Error ? error.message : "重命名失败");
    } finally {
      setRenameBusy(false);
    }
  };

  return (
    <div ref={containerRef} className="relative min-w-0" data-project-context-switcher>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        title={label}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault(); setOpen(true);
          requestAnimationFrame(() => {
            const items = containerRef.current?.querySelectorAll<HTMLButtonElement>('[role="menu"] button:not(:disabled)');
            if (items?.length) items[event.key === "ArrowUp" ? items.length - 1 : 0].focus();
          });
        }}
        className="group flex max-w-full items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <span className="truncate">{label}</span>
        <ChevronDown className={`size-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
      {open && (
          <motion.div
            key="project-menu"
            onKeyDown={(event) => {
              if ((event.target as HTMLElement).tagName === "INPUT" || !["ArrowDown", "ArrowUp", "Home", "End", "Tab"].includes(event.key)) return;
              if (event.key === "Tab") { setOpen(false); return; }
              event.preventDefault();
              const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
              const current = items.indexOf(document.activeElement as HTMLButtonElement);
              items[event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (current + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
            }}
            initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.98, y: reducedMotion ? 0 : -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.98, y: reducedMotion ? 0 : -2, transition: { duration: reducedMotion ? 0 : 0.1 } }}
            transition={{ duration: reducedMotion ? 0 : 0.16, ease: "easeOut" }}
            style={{ transformOrigin: "top left" }}
            className="absolute left-0 top-full z-50 mt-1 max-h-[300px] min-w-[200px] overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-lg" role="menu" aria-label={ariaLabel}>
            {busy && <div className="px-2.5 py-1.5 text-[11px] text-muted-foreground">{busyMessage}</div>}
            {onRename && (
              <>
                {editing ? (
                  <div className="p-1">
                    <input
                      autoFocus
                      value={renameDraft}
                      maxLength={80}
                      disabled={renameBusy}
                      onChange={(event) => setRenameDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (isImeCompositionKey(event) || event.key === "Process") return;
                        if (isEnterKey(event)) {
                          event.preventDefault();
                          void commitRename();
                        }
                        if (event.key === "Escape") {
                          event.preventDefault();
                          setEditing(false);
                          setRenameError(null);
                        }
                      }}
                      placeholder={renameLabel}
                      className="h-8 w-full rounded-md border border-border bg-background px-2 text-xs text-foreground outline-none focus:border-primary"
                    />
                    {renameError && <p className="mt-1 px-1 text-[10px] text-destructive">{renameError}</p>}
                    <div className="mt-1 flex justify-end gap-1">
                      <button
                        type="button"
                        disabled={renameBusy}
                        onClick={() => {
                          setEditing(false);
                          setRenameError(null);
                        }}
                        className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40"
                        aria-label="取消"
                        title="取消"
                      >
                        <X className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={renameBusy || !renameDraft.trim()}
                        onClick={() => void commitRename()}
                        className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="保存名称"
                        title="保存名称"
                      >
                        <Check className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    disabled={busy}
                    onClick={beginRename}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
                    {renameLabel}
                  </button>
                )}
                <div className="my-1 h-px bg-border" />
              </>
            )}
            {options.map((option) => (
              <button
                key={option.id}
                type="button"
                role="menuitemradio"
                aria-checked={option.id === currentId}
                disabled={busy}
                title={busy ? "生成进行中不可切换" : undefined}
                onClick={() => {
                  setOpen(false);
                  if (option.id !== currentId) onSwitch(option.id);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent ${option.id === currentId ? "font-medium text-foreground" : "text-muted-foreground"}`}
              >
                <span className="truncate">{option.label}</span>
                {option.id === currentId && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
              </button>
            ))}
            {onNew ? (
              <>
                <div className="my-1 h-px bg-border" />
                <button
                  type="button"
                  role="menuitem"
                  disabled={busy}
                  title={busy ? "生成进行中不可新建" : undefined}
                  onClick={() => {
                    setOpen(false);
                    onNew();
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  <Plus className="size-3.5 shrink-0" aria-hidden="true" /> {newLabel}
                </button>
              </>
            ) : null}
          </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Shared project context chrome for canvas and editing workspaces.
 * The surface owns only the visual contract; each caller supplies its
 * workspace-specific switcher as children so navigation/data ownership stays
 * with the caller.
 */
export function ProjectContextWidget({
  title,
  subtitle,
  onBack,
  children,
  className,
  canvasAnchor = false,
}: {
  title: string;
  subtitle?: string;
  onBack: () => void;
  children?: ReactNode;
  className?: string;
  /** Preserve the canvas tour anchor without making editing chrome part of the tour. */
  canvasAnchor?: boolean;
}) {
  return (
    <div
      data-project-context-widget
      data-canvas-project-widget={canvasAnchor ? "" : undefined}
      className={`flex min-w-0 items-center gap-1 rounded-xl border border-border py-1 pl-1 pr-3 shadow-md ${
        canvasAnchor ? "canvas-floating-chrome" : "bg-card"
      } ${className || ""}`}
    >
      <Button variant="ghost" size="sm" className="shrink-0 gap-1.5" onClick={onBack}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        项目
      </Button>
      <div className="min-w-0 max-w-56">
        <h1 className="truncate text-sm font-bold" title={title}>{title}</h1>
        {subtitle ? <p className="truncate text-[10px] text-muted-foreground">{subtitle}</p> : null}
        {children}
      </div>
    </div>
  );
}
