import React, { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import "../../_shared/diagram.css";
import "./style.css";

const edges = [
  {
    label: "Catmull–Rom",
    color: "#f71375",
    points: [
      [130, 59],
      [232, 57],
      [254, 21],
      [283, 33],
      [265, 56],
      [392, 59],
    ],
  },
  {
    label: "Bezier",
    color: "#17b975",
    points: [
      [130, 146],
      [392, 102],
    ],
  },
  {
    label: "Step",
    color: "#f67138",
    points: [
      [130, 218],
      [392, 177],
    ],
  },
  {
    label: "Linear",
    color: "#1675f9",
    points: [
      [130, 295],
      [186, 295],
      [186, 260],
      [247, 260],
      [247, 303],
      [312, 303],
      [312, 245],
      [392, 245],
    ],
  },
];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function segment(points, index, type) {
  const start = points[index],
    end = points[index + 1];
  const middle = (start[0] + end[0]) / 2;
  if (type === "Linear") return "L" + end;
  if (type === "Step") return "H" + middle + "V" + end[1] + "H" + end[0];
  if (type === "Bezier") return `C${middle},${start[1]} ${middle},${end[1]} ${end}`;
  const prev = points[index - 1] ?? start;
  const after = points[index + 2] ?? end;
  const first = start.map((value, axis) => value + (end[axis] - prev[axis]) / 6);
  const second = end.map((value, axis) => value - (after[axis] - start[axis]) / 6);
  return `C${first} ${second} ${end}`;
}

function midpoint(points, index, label) {
  const start = points[index],
    end = points[index + 1];
  if (label !== "Catmull–Rom") return start.map((value, axis) => (value + end[axis]) / 2);
  const prev = points[index - 1] ?? start;
  const after = points[index + 2] ?? end;
  return start.map((value, axis) => (9 * (value + end[axis]) - prev[axis] - after[axis]) / 16);
}

export default function EditableEdges({ onChange }) {
  const [paths, setPaths] = useState(edges);
  const [active, select] = useState(1);
  const [drag, setDrag] = useState(null);
  const svg = useRef(null);
  function update(row, points) {
    const next = paths.map((path, index) => (row === index ? { ...path, points } : path));
    setPaths(next);
    onChange?.(next);
  }
  function begin(event, row, index, insert = false) {
    if (event.button !== 0) return;
    event.stopPropagation();
    select(row);
    const root = svg.current;
    root.setPointerCapture(event.pointerId);
    const origin = paths[row];
    if (insert) {
      const points = [...origin.points];
      points.splice(index, 0, midpoint(points, index - 1, origin.label));
      update(row, points);
    }
    setDrag({ row, index, pointer: event.pointerId });
  }
  function move(event) {
    if (drag?.pointer !== event.pointerId) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      svg.current.getScreenCTM().inverse(),
    );
    const points = [...paths[drag.row].points];
    points[drag.index] = [clamp(point.x, 34, 438), clamp(point.y, 14, 314)];
    update(drag.row, points);
  }
  function remove(row, index) {
    if (index > 0 && index < paths[row].points.length - 1)
      update(
        row,
        paths[row].points.filter((_, pos) => pos !== index),
      );
  }
  function nudge(event, row, index) {
    if (["Backspace", "Delete"].includes(event.key)) {
      event.preventDefault();
      remove(row, index);
      return;
    }
    const keys = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const points = [...paths[row].points];
    points[index] = points[index].map((value, axis) =>
      clamp(value + keys[event.key][axis] * (event.shiftKey ? 10 : 2), axis ? 14 : 34, axis ? 314 : 438),
    );
    update(row, points);
  }
  return (
    <section className="diagram edge-editor">
      <div className="edge-legend">
        {edges.map((edge, index) => (
          <button
            key={edge.label}
            style={{ color: edge.color }}
            aria-pressed={active === index}
            onClick={() => select(index)}
          >
            {edge.label}
          </button>
        ))}
      </div>
      <svg
        ref={svg}
        viewBox="0 0 460 332"
        aria-label="Editable connections"
        onPointerMove={move}
        onLostPointerCapture={() => setDrag(null)}
        onPointerDown={() => select(null)}
      >
        {paths.map(({ label, color, points }, row) => {
          const path =
            "M" +
            points[0] +
            points
              .slice(1)
              .map((_, index) => segment(points, index, label))
              .join("");
          return (
            <g key={label} style={{ color }} data-active={active === row}>
              <path className="edge-stroke" d={path} />
              <path
                className="edge-target"
                d={path}
                onPointerDown={(event) => {
                  event.stopPropagation();
                  select(row);
                }}
              />
              {active === row &&
                !drag &&
                points.slice(1).map((_, index) => {
                  const [cx, cy] = midpoint(points, index, label);
                  return (
                    <circle
                      key={index}
                      className="edge-insert"
                      cx={cx}
                      cy={cy}
                      r={5}
                      aria-label={"Insert " + label + " point " + (index + 1)}
                      tabIndex={0}
                      role="button"
                      onPointerDown={(event) => begin(event, row, index + 1, true)}
                      onKeyDown={(event) => {
                        if (event.key !== "Enter" && event.key !== " ") return;
                        event.preventDefault();
                        const next = [...points];
                        next.splice(index + 1, 0, [cx, cy]);
                        update(row, next);
                      }}
                    />
                  );
                })}
              {points.map(([left, top], index) => {
                const isEnd = index === 0 || index === points.length - 1;
                if (!isEnd && active !== row) return null;
                return (
                  <g
                    key={index}
                    transform={"translate(" + left + " " + top + ")"}
                    className={isEnd ? "edge-end" : "edge-grip"}
                    tabIndex={0}
                    role="button"
                    aria-label={label + (isEnd ? (index ? " target" : " source") : " point " + index)}
                    onPointerDown={(event) => begin(event, row, index)}
                    onDoubleClick={() => remove(row, index)}
                    onKeyDown={(event) => nudge(event, row, index)}
                  >
                    {isEnd ? (
                      <>
                        <rect x={index ? 0 : -31} y={-15} width={31} height={30} rx={6} />
                        <circle r={3} />
                      </>
                    ) : (
                      <circle r={6} />
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      <button
        className="diagram-reset"
        aria-label="Reset edges"
        onClick={() => {
          setPaths(edges);
          select(1);
          onChange?.(edges);
        }}
      >
        <RotateCcw size={15} />
      </button>
    </section>
  );
}
