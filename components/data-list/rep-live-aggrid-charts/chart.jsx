import React, { useEffect, useRef, useState } from "react";
import { Rnd } from "react-rnd";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartColumn, ChartLine, Maximize2, Minimize2, X } from "lucide-react";

export const metrics = [
  { id: "stars", name: "Stars", color: "#5090dc" },
  { id: "forks", name: "Forks", color: "#ff9d39" },
  { id: "watchers", name: "Watchers", color: "#34b69d" },
];
export const integer = (value) => Number(value).toLocaleString("en-US");
const abbreviated = (value) => (value >= 1000 ? Number((value / 1000).toFixed(1)) + "K" : String(value));
const clip = (value, min, max) => Math.max(min, Math.min(max, value));

function initialBox() {
  const narrow = innerWidth < 400;
  const width = Math.min(innerWidth - 22, 850, Math.max(280, innerWidth * 0.68));
  const height = Math.min(innerHeight - 20, 470, Math.max(191, innerHeight * (narrow ? 0.44 : 0.63)));
  const left = narrow ? (innerWidth - width) / 2 : innerWidth - width - Math.min(30, innerWidth * 0.048);
  return {
    width,
    height,
    left,
    top: narrow ? innerHeight - height - 43 : (innerHeight - height) * 0.63,
  };
}

export default function RangeView({ rows, fields, kind, onKind, close }) {
  const [windowBox, place] = useState(initialBox);
  const [large, maximize] = useState(false);
  const [hidden, hide] = useState([]);
  const panel = useRef(null);
  const line = kind === "Line";
  const stacked = kind === "Stacked";
  const Plot = line ? LineChart : BarChart;
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    function resize() {
      place(initialBox());
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const shown = fields.filter((field) => !hidden.includes(field.id));
  const columnKey = fields.map((field) => field.id).join("-");
  useEffect(() => hide([]), [columnKey]);
  const bounds = large
    ? { left: 5, top: 5, width: innerWidth - 10, height: innerHeight - 10 }
    : windowBox;
  const step = (event, resize) => {
    const directions = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (large || !Object.hasOwn(directions, event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const [horizontal, vertical] = directions[event.key].map(
      (value) => value * (event.shiftKey ? 20 : 5),
    );
    if (resize)
      place({
        ...bounds,
        width: clip(bounds.width + horizontal, Math.min(248, innerWidth - 10), innerWidth - bounds.left),
        height: clip(
          bounds.height + vertical,
          Math.min(166, innerHeight - 10),
          innerHeight - bounds.top,
        ),
      });
    else
      place({
        ...bounds,
        left: clip(bounds.left + horizontal, 0, innerWidth - bounds.width),
        top: clip(bounds.top + vertical, 0, innerHeight - bounds.height),
      });
  };
  return (
    <Rnd
      className="metric-window"
      bounds="parent"
      size={{ width: bounds.width, height: bounds.height }}
      position={{ x: bounds.left, y: bounds.top }}
      minWidth={Math.min(248, innerWidth - 10)}
      minHeight={Math.min(166, innerHeight - 10)}
      disableDragging={large}
      enableResizing={!large && { bottomRight: true }}
      dragHandleClassName="metrics-grab"
      resizeHandleComponent={{
        bottomRight: (
          <div
            className="metric-sizer"
            role="button"
            tabIndex={0}
            aria-label="Resize chart"
            onKeyDown={(event) => step(event, true)}
          />
        ),
      }}
      onResizeStop={(_, direction, view, delta, position) =>
        place({ left: position.x, top: position.y, width: view.offsetWidth, height: view.offsetHeight })
      }
      onDragStop={(_, point) => place((current) => ({ ...current, left: point.x, top: point.y }))}
    >
      <section
        role="dialog"
        ref={panel}
        tabIndex={-1}
        aria-label="Range Chart"
        className="metric-plot"
        data-kind={kind}
        data-rows={rows.length}
        data-series={shown.map((field) => field.id).join(",")}
      >
        <header>
          <div
            className="metrics-grab"
            tabIndex={0}
            aria-label="Move chart"
            role="button"
            onKeyDown={(event) => step(event, false)}
            onDoubleClick={() => maximize(!large)}
          >
            Range Chart
          </div>
          <button
            type="button"
            onClick={() => onKind(line ? "Grouped" : "Line")}
            aria-label={line ? "Switch to columns" : "Switch to line"}
          >
            {line ? <ChartColumn /> : <ChartLine />}
          </button>
          <button
            type="button"
            onClick={() => maximize(!large)}
            aria-label={large ? "Restore chart" : "Maximize chart"}
          >
            {large ? <Minimize2 /> : <Maximize2 />}
          </button>
          <button type="button" aria-label="Close chart" onClick={close}>
            <X />
          </button>
        </header>
        <div className="metric-area">
          <ResponsiveContainer width="100%" height="100%" minWidth={20} minHeight={20}>
            <Plot data={rows} margin={{ top: 10, right: 12, bottom: 0, left: 2 }} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="#e5e8ed" />
              <XAxis
                dataKey="label"
                minTickGap={9}
                tickLine={false}
                height={23}
                tick={{ fill: "#474d54", fontSize: 10 }}
                axisLine={{ stroke: "#d6d9dd" }}
              />
              <YAxis
                width={40}
                axisLine={false}
                tickLine={false}
                tickCount={4}
                tick={{ fill: "#474d54", fontSize: 10 }}
                tickFormatter={abbreviated}
              />
              <Tooltip
                isAnimationActive={false}
                formatter={integer}
                contentStyle={{ fontSize: 11, borderRadius: 6, padding: 8, lineHeight: 1.2 }}
              />
              {shown.map((field) =>
                line ? (
                  <Line
                    type="linear"
                    key={field.id}
                    dataKey={field.id}
                    name={field.name}
                    stroke={field.color}
                    strokeWidth={2.2}
                    dot={{ r: 3, strokeWidth: 1 }}
                    isAnimationActive={false}
                  />
                ) : (
                  <Bar
                    key={field.id}
                    dataKey={field.id}
                    name={field.name}
                    stackId={stacked ? "group" : undefined}
                    fill={field.color}
                    isAnimationActive={false}
                  />
                ),
              )}
            </Plot>
          </ResponsiveContainer>
        </div>
        <div className="metrics-legend">
          {fields.map((field) => {
            const visible = !hidden.includes(field.id);
            return (
              <button
                type="button"
                key={field.id}
                aria-label={"Series " + field.name}
                aria-pressed={visible}
                disabled={visible && shown.length === 1}
                onClick={() =>
                  hide(visible ? [...hidden, field.id] : hidden.filter((id) => id !== field.id))
                }
              >
                <i style={{ background: field.color }} />
                {field.name}
              </button>
            );
          })}
        </div>
      </section>
    </Rnd>
  );
}
