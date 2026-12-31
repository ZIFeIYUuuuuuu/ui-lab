import React, { useRef, useState } from "react";
import { getStroke } from "perfect-freehand";
import { Undo2, Redo2, Trash2 } from "lucide-react";
import "./style.css";

const inks = { Ink: "#222534", Blue: "#3556e8", Coral: "#f3644e", Mint: "#2b9e88" };

function outline(points, size, simulated, last) {
  const contour = getStroke(points, {
    size,
    thinning: 0.73,
    smoothing: 0.58,
    streamline: 0.53,
    simulatePressure: simulated,
    last,
  });
  if (!contour.length) return "";
  const commands = contour.map(([left, top], index) => {
    const [nextLeft, nextTop] = contour[(index + 1) % contour.length];
    return `Q${left} ${top} ${(left + nextLeft) / 2} ${(top + nextTop) / 2}`;
  });
  return "M" + contour[0].join(" ") + commands.join("") + "Z";
}

function BrushSample({ size, color }) {
  const points = Array.from({ length: 104 }, (_, index) => {
    const progress = index / 103;
    return [
      55 + progress * 270,
      75 + Math.sin(progress * 5 * Math.PI) * (39 - progress * 25),
      Math.pow(Math.sin(progress * Math.PI), 2),
    ];
  });
  return <path d={outline(points, size, false, true)} fill={color} />;
}

export default function PressureInk({ onChange }) {
  const [color, setColor] = useState(inks.Blue);
  const [size, setSize] = useState(17);
  const [history, setHistory] = useState([[]]);
  const [current, setCurrent] = useState(0);
  const strokes = history[current];
  const [pending, setPending] = useState(null);
  const pen = useRef(null);
  function change(next) {
    setHistory([...history.slice(0, current + 1), next]);
    setCurrent(current + 1);
    onChange?.(next);
  }
  function seek(index) {
    setCurrent(index);
    onChange?.(history[index]);
  }
  function draw(event, last = false) {
    const stroke = pen.current;
    if (stroke?.pointer !== event.pointerId) return;
    const inverse = event.currentTarget.getScreenCTM().inverse();
    const samples = event.nativeEvent.getCoalescedEvents?.();
    for (const sample of samples?.length ? samples : [event]) {
      const position = new DOMPoint(sample.clientX, sample.clientY).matrixTransform(inverse);
      stroke.points.push([position.x, position.y, sample.pressure]);
    }
    const shape = {
      color: stroke.color,
      points: outline(stroke.points, stroke.size, stroke.simulated, last),
    };
    if (last) {
      pen.current = null;
      setPending(null);
      change([...strokes, shape]);
    } else {
      setPending(shape);
    }
  }
  return (
    <section className="pressure-ink" aria-label="Pressure-sensitive drawing pad">
      <svg
        viewBox="0 0 380 172"
        aria-label="Draw here"
        onPointerDown={(event) => {
          if (pen.current || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          pen.current = {
            pointer: event.pointerId,
            color,
            size,
            simulated: event.pointerType !== "pen",
            points: [],
          };
          draw(event);
        }}
        onPointerMove={(event) => draw(event)}
        onPointerUp={(event) => draw(event, true)}
        onLostPointerCapture={(event) => {
          if (pen.current?.pointer === event.pointerId) {
            pen.current = null;
            setPending(null);
          }
        }}
      >
        {!strokes.length && !pending && (
          <>
            <BrushSample color={color} size={size} />
            <text textAnchor="middle" x="190" y="144">
              Draw to try the brush
            </text>
          </>
        )}
        {strokes.map((stroke, index) => (
          <path key={index} fill={stroke.color} d={stroke.points} />
        ))}
        {pending && <path fill={pending.color} d={pending.points} />}
      </svg>
      <div className="ink-controls">
        {Object.entries(inks).map(([name, ink]) => (
          <button
            key={ink}
            aria-label={name}
            aria-pressed={color === ink}
            style={{ "--ink": ink }}
            onClick={() => setColor(ink)}
          />
        ))}
        <input
          aria-label="Brush width"
          min={3}
          max={32}
          value={size}
          type="range"
          style={{ accentColor: color }}
          onChange={(event) => setSize(event.target.valueAsNumber)}
        />
        <button aria-label="Undo" disabled={!current} onClick={() => seek(current - 1)}>
          <Undo2 />
        </button>
        <button
          aria-label="Redo"
          disabled={current === history.length - 1}
          onClick={() => seek(current + 1)}
        >
          <Redo2 />
        </button>
        <button aria-label="Clear" disabled={!strokes.length} onClick={() => change([])}>
          <Trash2 />
        </button>
      </div>
    </section>
  );
}
