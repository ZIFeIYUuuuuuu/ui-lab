"use client";

import { useId, type ReactNode } from "react";
import { AlignCenter, AlignLeft, AlignRight } from "@/components/moyag/icons";

export type PropertyPanelKind = "pen" | "text" | "shape" | "freedraw";

interface CanvasPropertyPanelProps {
  kind: PropertyPanelKind;
  values: Record<string, unknown>;
  onChange: (patch: Record<string, unknown>) => void;
  onExitPen?: () => void;
}

const PRESETS = ["#111827", "#ffffff", "#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6", "#ec4899"];
const FONTS = [
  { value: "Inter, system-ui, sans-serif", label: "Inter" },
  { value: "system-ui, sans-serif", label: "系统" },
  { value: "Georgia, serif", label: "衬线" },
  { value: "ui-monospace, monospace", label: "等宽" },
];
const WEIGHTS = [
  { value: 400, label: "Regular" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semibold" },
  { value: 700, label: "Bold" },
];
const SHAPES = [
  { value: "rect", label: "矩形" },
  { value: "ellipse", label: "椭圆" },
  { value: "diamond", label: "菱形" },
  { value: "polygon", label: "多边形" },
  { value: "star", label: "星形" },
  { value: "line", label: "线条" },
  { value: "arrow", label: "箭头" },
];

const selectClass = "h-8 rounded-md border border-border bg-background px-2 text-[12px] outline-none hover:border-muted-foreground/40";

function toHex(color: unknown): string {
  if (typeof color !== "string") return "#111827";
  if (/^#[0-9a-f]{6}$/i.test(color)) return color.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(color)) return `#${color.slice(1).split("").map((part) => part + part).join("")}`.toLowerCase();
  const match = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (match) return `#${[match[1], match[2], match[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`;
  return "#111827";
}

function str(values: Record<string, unknown>, key: string, fallback: string): string {
  return typeof values[key] === "string" ? String(values[key]) : fallback;
}

function num(values: Record<string, unknown>, key: string, fallback: number): number {
  return Number.isFinite(Number(values[key])) ? Number(values[key]) : fallback;
}

function Divider() {
  return <span className="mx-1 h-6 w-px bg-border" />;
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[11px] text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function ColorButton({ value, onChange, title }: { value: string; onChange: (color: string) => void; title?: string }) {
  const id = useId();
  return (
    <label htmlFor={id} title={title || "颜色"} className="relative grid size-7 cursor-pointer place-items-center rounded-full ring-1 ring-border" style={{ background: value }}>
      <input id={id} type="color" value={toHex(value)} onChange={(event) => onChange(event.target.value)} onMouseDown={(event) => event.stopPropagation()} className="absolute inset-0 cursor-pointer opacity-0" />
    </label>
  );
}

function Presets({ onPick }: { onPick: (color: string) => void }) {
  return (
    <div className="flex items-center gap-1">
      {PRESETS.map((color) => (
        <button
          key={color}
          type="button"
          title={color}
          onMouseDown={(event) => event.stopPropagation()}
          onClick={() => onPick(color)}
          className="size-5 rounded-full ring-1 ring-border transition-transform hover:scale-110"
          style={{ background: color }}
        />
      ))}
    </div>
  );
}

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] text-muted-foreground">{label}</span>
      <input type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} onMouseDown={(event) => event.stopPropagation()} className="h-1 w-24 cursor-pointer accent-primary" />
      <span className="w-7 text-right text-[11px] tabular-nums text-muted-foreground">{value}</span>
    </div>
  );
}

function Align({ value, onChange }: { value: string; onChange: (align: "left" | "center" | "right") => void }) {
  const options = [
    { value: "left" as const, label: "左对齐", Icon: AlignLeft },
    { value: "center" as const, label: "居中", Icon: AlignCenter },
    { value: "right" as const, label: "右对齐", Icon: AlignRight },
  ];
  return (
    <div className="flex items-center gap-0.5">
      {options.map(({ value: option, label, Icon }) => (
        <button
          key={option}
          type="button"
          title={label}
          aria-label={label}
          onMouseDown={(event) => event.stopPropagation()}
          onClick={() => onChange(option)}
          className={`grid size-7 place-items-center rounded-md transition-colors ${value === option ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"}`}
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  );
}

export function CanvasPropertyPanel({ kind, values, onChange, onExitPen }: CanvasPropertyPanelProps) {
  return (
    <div onMouseDown={(event) => event.stopPropagation()} className="pointer-events-auto flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-foreground shadow-lg">
      {kind === "pen" && (
        <>
          <span className="pl-1 text-[12px] font-medium">画笔</span>
          <ColorButton value={str(values, "color", "#111827")} onChange={(color) => onChange({ color })} />
          <Presets onPick={(color) => onChange({ color })} />
          <Divider />
          <Slider label="笔宽" value={num(values, "size", 6)} min={1} max={40} onChange={(size) => onChange({ size })} />
          <Divider />
          <button type="button" onClick={onExitPen} className="rounded-md px-2 py-1 text-[12px] text-muted-foreground hover:bg-accent">完成</button>
        </>
      )}

      {kind === "text" && (
        <>
          <ColorButton value={str(values, "color", "#111827")} onChange={(color) => onChange({ color })} title="文字颜色" />
          <Divider />
          <select value={str(values, "fontFamily", FONTS[0].value)} onChange={(event) => onChange({ fontFamily: event.target.value })} onMouseDown={(event) => event.stopPropagation()} className={selectClass}>
            {FONTS.map((font) => <option key={font.value} value={font.value}>{font.label}</option>)}
          </select>
          <select value={String(num(values, "weight", 400))} onChange={(event) => onChange({ weight: Number(event.target.value) })} onMouseDown={(event) => event.stopPropagation()} className={selectClass}>
            {WEIGHTS.map((weight) => <option key={weight.value} value={weight.value}>{weight.label}</option>)}
          </select>
          <Divider />
          <Slider label="字号" value={num(values, "fontSize", 18)} min={8} max={160} onChange={(fontSize) => onChange({ fontSize })} />
          <Divider />
          <Align value={str(values, "align", "left")} onChange={(align) => onChange({ align })} />
        </>
      )}

      {kind === "shape" && (
        <>
          <Labeled label="形状">
            <select value={str(values, "shape", "rect")} onChange={(event) => onChange({ shape: event.target.value })} onMouseDown={(event) => event.stopPropagation()} className={selectClass}>
              {SHAPES.map((shape) => <option key={shape.value} value={shape.value}>{shape.label}</option>)}
            </select>
          </Labeled>
          <Divider />
          <Labeled label="填充"><ColorButton value={str(values, "fill", "rgba(99,102,241,0.12)")} onChange={(fill) => onChange({ fill })} /></Labeled>
          <Divider />
          <Labeled label="描边"><ColorButton value={str(values, "stroke", "#6366f1")} onChange={(stroke) => onChange({ stroke })} /></Labeled>
          <Divider />
          <Slider label="描边宽" value={num(values, "strokeWidth", 2)} min={0} max={16} onChange={(strokeWidth) => onChange({ strokeWidth })} />
        </>
      )}

      {kind === "freedraw" && (
        <>
          <span className="pl-1 text-[12px] font-medium">填色</span>
          <ColorButton value={str(values, "color", "#111827")} onChange={(color) => onChange({ color })} />
          <Presets onPick={(color) => onChange({ color })} />
        </>
      )}
    </div>
  );
}
