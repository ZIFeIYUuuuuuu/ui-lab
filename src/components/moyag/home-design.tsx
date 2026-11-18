"use client";

import {
  createContext, useContext, useLayoutEffect, useRef, useState,
  type MouseEvent, type ReactNode,
} from "react";
import { Pencil, X } from "@/components/moyag/icons";
import styles from "./home-design.module.css";

const REGIONS = {
  navigation: { label: "顶部导航", variants: { original: "悬浮岛", alternate: "横向栏" } },
  headline: { label: "主标题", variants: { original: "居中强调", alternate: "左对齐" } },
  composer: { label: "输入区", variants: { original: "自由输入", alternate: "示例起稿" } },
} as const;
type Region = keyof typeof REGIONS;
type Variant = keyof (typeof REGIONS)[Region]["variants"];
type Adopted = Partial<Record<Region, Variant>>;
type Preview = { region: Region; variant: Variant };

const STORAGE_KEY = "vision-agent.home-design.v1";
const REGION_KEYS = Object.keys(REGIONS) as Region[];
const EDITOR_ID = "home-design-editor";
const COMPOSER_REVISION = 2;

function readAdopted(): Adopted {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
    return Object.fromEntries(REGION_KEYS
      // The previous alternate was only a visual skin.
      .filter((region) => region !== "composer" || saved.composer !== "alternate" || saved.composerRevision === COMPOSER_REVISION)
      .filter((region) => Object.hasOwn(REGIONS[region].variants, saved[region]))
      .map((region) => [region, saved[region]]));
  } catch {
    return {};
  }
}

function useHomeDesignState() {
  const [adopted, setAdopted] = useState<Adopted>(readAdopted);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [editing, setEditing] = useState(true);
  const [storageFailed, setStorageFailed] = useState(false);
  const firstChoice = useRef<HTMLButtonElement>(null);

  function select(region: Region, moveFocus = false) {
    setPreview((current) => current?.region === region
      ? current
      : { region, variant: adopted[region] ?? "original" });
    if (moveFocus) requestAnimationFrame(() => firstChoice.current?.focus({ preventScroll: true }));
  }

  function dismiss() {
    setPreview(null);
    if (preview) document.getElementById(`home-design-pick-${preview.region}`)?.focus({ preventScroll: true });
  }

  function changeMode() {
    setPreview(null);
    setEditing(!editing);
  }

  function adopt() {
    if (!preview || adopted[preview.region] === preview.variant) return;
    const next = { ...adopted, [preview.region]: preview.variant };
    setAdopted(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...next, composerRevision: COMPOSER_REVISION }));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }

  return {
    adopted, preview, editing, storageFailed, firstChoice, select,
    dismiss, changeMode, adopt, setPreview,
  };
}

const HomeDesignContext = createContext<ReturnType<typeof useHomeDesignState> | null>(null);

export function HomeDesignProvider({ children }: { children: ReactNode }) {
  return <HomeDesignContext.Provider value={useHomeDesignState()}>{children}</HomeDesignContext.Provider>;
}

export function useHomeDesignRegion(region: Region, enabled = true) {
  const design = useContext(HomeDesignContext);
  const editing = Boolean(enabled && design?.editing);
  const selected = editing && design?.preview?.region === region;
  const variant = enabled && design
    ? (selected ? design.preview?.variant : design.adopted[region]) ?? "original"
    : "original";

  function onClickCapture(event: MouseEvent<HTMLElement>) {
    if (!editing || !design || (event.target as Element).closest("[data-home-design-pick]")) return;
    if (region === "navigation") {
      event.preventDefault();
      event.stopPropagation();
    }
    design.select(region, region === "navigation" && event.detail === 0);
  }

  return {
    className: enabled ? styles.region : undefined,
    "data-home-design-region": enabled ? region : undefined,
    "data-home-design-variant": enabled ? variant : undefined,
    "data-home-design-pickable": editing || undefined,
    "data-home-design-selected": selected || undefined,
    onClickCapture: editing ? onClickCapture : undefined,
  };
}

export function HomeDesignPick({ region }: { region: Region }) {
  const design = useContext(HomeDesignContext);
  if (!design?.editing) return null;
  const label = REGIONS[region].label;
  return (
    <button
      type="button"
      id={`home-design-pick-${region}`}
      className={styles.pick}
      data-home-design-pick
      aria-label={`选择${label}`}
      aria-pressed={design.preview?.region === region}
      aria-controls={EDITOR_ID}
      onClick={(event) => design.select(region, event.detail === 0)}
    >
      <Pencil aria-hidden="true" />
      {label}
    </button>
  );
}

function SelectionFrame({ region }: { region: Region | undefined }) {
  const frame = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const outline = frame.current;
    const target = region && document.querySelector<HTMLElement>(`[data-home-design-region="${region}"]`);
    if (!outline || !target) return;

    function update() {
      if (!outline || !target) return;
      const { x, y, width, height } = target.getBoundingClientRect();
      outline.style.setProperty("--selection-x", `${x - 4}px`);
      outline.style.setProperty("--selection-y", `${y - 4}px`);
      outline.style.width = `${width + 8}px`;
      outline.style.height = `${height + 8}px`;
      const radius = Number.parseFloat(getComputedStyle(target).borderTopLeftRadius);
      outline.style.borderRadius = `${Math.min(radius + 4, (height + 8) / 2)}px`;
    }

    update();
    const observer = new ResizeObserver(update);
    observer.observe(target);
    window.addEventListener("resize", update);
    document.addEventListener("scroll", update, { capture: true, passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      document.removeEventListener("scroll", update, true);
    };
  }, [region]);

  return <div className={styles.frame} ref={frame} data-selection-frame={region} aria-hidden="true" />;
}

export function HomeDesignToolbar() {
  const design = useContext(HomeDesignContext);

  if (!design) return null;
  const { preview, adopted, editing } = design;
  const component = preview && REGIONS[preview.region];
  const saved = preview && adopted[preview.region];
  const alreadyAdopted = Boolean(preview && saved === preview.variant);

  return (
    <>
      <SelectionFrame region={preview?.region} />
      <aside className={styles.toolbar} id={EDITOR_ID} aria-label="首页组件编辑"
        onKeyDown={(event) => {
          if (event.key === "Escape" && preview) design.dismiss();
        }}
      >
        <div className={styles.toolbarContent}>
          {preview && component ? (
            <>
              <strong className={styles.regionName}>{component.label}</strong>
              <div className={styles.options} role="group" aria-label={`${component.label}候选版本`} data-preview-variant={preview.variant}>
                <span className={styles.indicator} aria-hidden="true" />
                {(["original", "alternate"] as const).map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    ref={variant === preview.variant ? design.firstChoice : undefined}
                    aria-pressed={variant === preview.variant}
                    onClick={() => design.setPreview({ region: preview.region, variant })}
                  >
                    {component.variants[variant]}
                  </button>
                ))}
              </div>
              <span className={styles.saved} role="status">
                {saved ? `${design.storageFailed ? "本页已采用" : "已采用"} · ${component.variants[saved]}` : "尚未采用"}
              </span>
              <button type="button" className={styles.adopt} aria-disabled={alreadyAdopted} onClick={design.adopt}>
                {alreadyAdopted ? "已采用此版" : "采用此版"}
              </button>
              <button type="button" className={styles.close} aria-label="关闭组件选择" onClick={design.dismiss}>
                <X aria-hidden="true" />
              </button>
            </>
          ) : (
            <span className={styles.hint}>
              {editing ? "点选导航、主标题或输入区" : "页面试用中"}
            </span>
          )}
        </div>
        <button type="button" className={styles.mode} onClick={design.changeMode}>
          {editing ? "试用页面" : "编辑组件"}
        </button>
      </aside>
    </>
  );
}
