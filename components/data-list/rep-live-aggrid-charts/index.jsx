import React, { useEffect, useRef, useState } from "react";
import {
  ChartColumn,
  ChevronRight,
  ChartLine,
  ChartColumnStacked,
  ChevronLeft,
  TableCellsSplit,
  ChevronDown,
  RotateCcw,
} from "lucide-react";
import RangeView, { metrics, integer } from "./chart";
import snapshot from "./repositories.json";
import "./style.css";

const initial = { from: [0, 0], to: [3, 1] };
const { rows } = snapshot;
const bound = (value, min, max) => Math.max(min, Math.min(max, value));
function ordered({ from, to }) {
  return {
    top: Math.min(from[0], to[0]),
    bottom: Math.max(from[0], to[0]),
    left: Math.min(from[1], to[1]),
    right: Math.max(from[1], to[1]),
  };
}

function Menu({ origin, onPick, onClose }) {
  const [level, setLevel] = useState(origin.level);
  const box = useRef(null);
  const items =
    level === 0
      ? [
          ["Chart Range", ChartColumn, 1],
          ["Select all", TableCellsSplit],
        ]
      : level === 1
        ? [
            ["Column", ChartColumn, 2],
            ["Line", ChartLine],
          ]
        : [
            ["Grouped", ChartColumn],
            ["Stacked", ChartColumnStacked],
          ];
  useEffect(() => {
    const outside = (event) => {
      if (!box.current.contains(event.target)) onClose();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [onClose]);
  useEffect(() => {
    box.current.querySelector('[role="menuitem"]')?.focus({ preventScroll: true });
  }, [level]);
  return (
    <div
      role="menu"
      ref={box}
      aria-label="Chart options"
      className="grid-menu"
      style={{ top: bound(origin.y, 6, innerHeight - 117), left: bound(origin.x, 6, innerWidth - 192) }}
      onKeyDown={(event) => {
        const commands = [...box.current.querySelectorAll('[role="menuitem"]')];
        const index = commands.indexOf(event.target);
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          commands[
            (index + (event.key === "ArrowDown" ? 1 : -1) + commands.length) % commands.length
          ].focus();
        } else if (event.key === "ArrowRight" && items[index]?.[2]) setLevel(items[index][2]);
        else if (event.key === "ArrowLeft" && level > 0) setLevel(level - 1);
      }}
    >
      {level > 0 && (
        <button
          type="button"
          className="grid-heading"
          aria-label="Back"
          onClick={() => setLevel(level - 1)}
        >
          <ChevronLeft />
          {level === 1 ? "Chart Range" : "Column"}
        </button>
      )}
      {items.map(([name, Icon, next]) => (
        <button
          key={name}
          type="button"
          role="menuitem"
          aria-haspopup={next ? "menu" : undefined}
          onClick={() => (next ? setLevel(next) : onPick(name))}
        >
          <Icon />
          <span>{name}</span>
          {next && <ChevronRight />}
        </button>
      ))}
    </div>
  );
}

export default function RangeGrid() {
  const [selection, select] = useState(initial);
  const [menu, showMenu] = useState(null);
  const [chart, plot] = useState("Grouped");
  const drag = useRef(null);
  const grid = useRef(null);
  const { left, right, top, bottom } = ordered(selection);
  const chosen = rows.slice(top, bottom + 1);
  const fields = metrics.slice(left, right + 1);
  const values = chosen.flatMap((row) => fields.map((field) => row[field.id]));
  const total = values.reduce((sum, value) => sum + value, 0);
  const active = (row, col) => row >= top && row <= bottom && col >= left && col <= right;
  const focus = (row, col) =>
    grid.current?.querySelector('[data-cell="' + row + "," + col + '"]')?.focus({ preventScroll: true });
  function choose(kind) {
    showMenu(null);
    if (kind === "Select all") {
      select({ from: [0, 0], to: [rows.length - 1, metrics.length - 1] });
      focus(0, 0);
    } else plot(kind);
  }
  function begin(event, row, col) {
    if (event.button !== 0 || drag.current) return;
    const from = event.shiftKey ? selection.from : [row, col];
    drag.current = { pointer: event.pointerId, from };
    grid.current.setPointerCapture(event.pointerId);
    select({ from, to: [row, col] });
    focus(row, col);
  }
  function extend(event) {
    const current = drag.current;
    if (current?.pointer !== event.pointerId) return;
    const box = grid.current.getBoundingClientRect();
    if (event.clientY < box.top + 34) grid.current.scrollTop -= 10;
    if (event.clientY > box.bottom - 13) grid.current.scrollTop += 10;
    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-cell]");
    if (!cell) return;
    const to = cell.dataset.cell.split(",").map(Number);
    select({ from: current.from, to });
  }
  function context(event, row, col) {
    event.preventDefault();
    if (!active(row, col)) select({ from: [row, col], to: [row, col] });
    const area = event.currentTarget.getBoundingClientRect();
    showMenu({ x: event.clientX || area.left, y: event.clientY || area.bottom, level: 0 });
  }
  function keyboard(event, row, col) {
    if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))
      return context(event, row, col);
    if (event.key === "Enter") {
      event.preventDefault();
      choose("Grouped");
      return;
    }
    const deltas = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (!Object.hasOwn(deltas, event.key)) return;
    event.preventDefault();
    const [vertical, horizontal] = deltas[event.key];
    const to = [
      bound(row + vertical, 0, rows.length - 1),
      bound(col + horizontal, 0, metrics.length - 1),
    ];
    select({ from: event.shiftKey ? selection.from : to, to });
    const next = grid.current.querySelector('[data-cell="' + to + '"]');
    next?.focus({ preventScroll: true });
    next?.scrollIntoView({ block: "nearest" });
  }
  function close() {
    if (menu) showMenu(null);
    else plot(null);
    focus(...selection.to);
  }
  return (
    <section
      className="range-study"
      onKeyDownCapture={(event) => {
        if (event.key === "Escape" && (menu || chart)) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}
    >
      <header className="range-top">
        <strong>GitHub</strong>
        <time dateTime={snapshot.capturedUTC}>{snapshot.capturedUTC}</time>
        <button
          type="button"
          className="plot-command"
          aria-haspopup="menu"
          aria-expanded={Boolean(menu)}
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            showMenu({ x: rect.right - 182, y: rect.bottom + 3, level: 1 });
          }}
        >
          <ChartColumn />
          Chart Range
          <ChevronDown />
        </button>
        <button
          type="button"
          aria-label="Reset range"
          onClick={() => {
            select(initial);
            plot(null);
            showMenu(null);
            grid.current.scrollTop = 0;
          }}
        >
          <RotateCcw />
        </button>
      </header>
      <section
        className="range-grid"
        role="grid"
        aria-label="GitHub repositories"
        aria-multiselectable="true"
        ref={grid}
        onPointerMove={extend}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <div role="row" className="metric-row metric-names">
          <span role="columnheader">Repository</span>
          {metrics.map((field) => (
            <span key={field.id} role="columnheader">
              {field.name}
            </span>
          ))}
        </div>
        {rows.map((entry, row) => (
          <div role="row" className="metric-row" key={entry.repo}>
            <span role="rowheader" title={entry.repo}>
              <small>{row + 1}</small>
              {entry.label}
            </span>
            {metrics.map(({ id, name }, col) => {
              const selected = active(row, col);
              const edges = [
                row === top && "top",
                row === bottom && "bottom",
                col === left && "left",
                col === right && "right",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <div
                  role="gridcell"
                  key={id}
                  data-cell={row + "," + col}
                  aria-selected={selected}
                  data-edges={selected ? edges : ""}
                  aria-label={entry.label + " " + name + " " + integer(entry[id])}
                  tabIndex={row === selection.to[0] && col === selection.to[1] ? 0 : -1}
                  onPointerDown={(event) => begin(event, row, col)}
                  onKeyDown={(event) => keyboard(event, row, col)}
                  onContextMenu={(event) => context(event, row, col)}
                >
                  {integer(entry[id])}
                </div>
              );
            })}
          </div>
        ))}
      </section>
      <footer className="range-stats">
        <span>
          Rows <strong>{rows.length}</strong>
        </span>
        <output>
          Count <strong>{values.length}</strong>
          <span>
            Avg <strong>{integer(Math.round(total / values.length))}</strong>
          </span>{" "}
          Sum <strong>{integer(total)}</strong>
        </output>
      </footer>
      {chart && <RangeView rows={chosen} fields={fields} kind={chart} onKind={plot} close={close} />}
      {menu && <Menu origin={menu} onPick={choose} onClose={() => showMenu(null)} />}
    </section>
  );
}
