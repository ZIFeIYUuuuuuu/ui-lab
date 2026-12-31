import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Compass, Minus, Plus } from "lucide-react";
import { clamp, turn, initial, paths, projection } from "./routes";
import airports from "./assets/airports.json";
import "./style.css";

const format = (number) => number.toLocaleString("en-US");

export default function FlightPaths({ onRoute }) {
  const [size, measure] = useState({ width: 0, height: 0 });
  const [view, setView] = useState(initial);
  const [expanded, expand] = useState(false);
  const [active, select] = useState(null);
  const [hover, point] = useState(null);
  const globe = useRef(null);
  const summary = useRef(null);
  const anchor = useRef(null);
  const frame = useRef(null);
  const latest = useRef(initial);
  const globeView = useMemo(
    () => (size.width ? projection(view, size.width, size.height, size.summary) : null),
    [view, size],
  );
  const station = globeView?.terminals.find((terminal) => terminal.id === hover);
  useLayoutEffect(() => {
    const surface = globe.current;
    const panel = summary.current;
    const update = () =>
      measure({
        width: surface.clientWidth,
        height: surface.clientHeight,
        summary: {
          left: 0,
          top: 0,
          right: panel.offsetLeft + panel.offsetWidth + 4,
          bottom: panel.offsetTop + panel.offsetHeight + 4,
        },
      });
    const observer = new ResizeObserver(update);
    observer.observe(surface);
    observer.observe(panel);
    update();
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function paint(next) {
    latest.current = next;
    setView(next);
  }
  function reframe(target) {
    cancelAnimationFrame(frame.current);
    const origin = latest.current;
    const delta = turn(target.longitude - origin.longitude);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(target);
      return;
    }
    const time = performance.now();
    const transition = (now) => {
      const fraction = clamp((now - time) / 450, 0, 1);
      const ease = fraction * fraction * (3 - 2 * fraction);
      if (fraction === 1) {
        paint(target);
        return;
      }
      paint({
        longitude: turn(origin.longitude + delta * ease),
        latitude: origin.latitude + (target.latitude - origin.latitude) * ease,
        zoom: origin.zoom + (target.zoom - origin.zoom) * ease,
      });
      frame.current = requestAnimationFrame(transition);
    };
    frame.current = requestAnimationFrame(transition);
  }
  function zoom(factor) {
    cancelAnimationFrame(frame.current);
    paint({ ...latest.current, zoom: clamp(latest.current.zoom * factor, 0.65, 3.8) });
  }
  function centerRoute(index) {
    const route = paths[index];
    select(index);
    point(null);
    reframe({ ...route.midpoint, zoom: 1.12 });
    onRoute?.({ from: route.from, to: route.to, kilometers: route.kilometers });
  }
  function begin(event) {
    if (event.button !== 0 || anchor.current || !globeView) return;
    cancelAnimationFrame(frame.current);
    globe.current.focus({ preventScroll: true });
    globe.current.setPointerCapture(event.pointerId);
    point(null);
    anchor.current = {
      id: event.pointerId,
      view: latest.current,
      left: event.clientX,
      top: event.clientY,
      scale: globeView.scale,
    };
  }
  function pan(event) {
    const capture = anchor.current;
    if (capture?.id !== event.pointerId) return;
    const radians = 180 / (Math.PI * capture.scale);
    const longitude = capture.view.longitude - (event.clientX - capture.left) * radians;
    const latitude = capture.view.latitude + (event.clientY - capture.top) * radians;
    paint({ ...capture.view, longitude: turn(longitude), latitude: clamp(latitude, -82, 82) });
  }
  function keyboard(event) {
    const actions = { ArrowUp: [0, 8], ArrowDown: [0, -8], ArrowLeft: [-12, 0], ArrowRight: [12, 0] };
    if (Object.hasOwn(actions, event.key)) {
      event.preventDefault();
      cancelAnimationFrame(frame.current);
      const [x, y] = actions[event.key];
      paint({
        ...view,
        longitude: turn(view.longitude + x),
        latitude: clamp(view.latitude + y, -82, 82),
      });
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      zoom(1.5);
    } else if (event.key === "-") {
      event.preventDefault();
      zoom(1 / 1.5);
    } else if (event.key === "Home") {
      event.preventDefault();
      reset();
    }
  }
  function reset() {
    select(null);
    point(null);
    reframe(initial);
  }
  return (
    <section className="flight-map" aria-label="Flight paths">
      <div
        className="earth"
        ref={globe}
        role="region"
        tabIndex={0}
        aria-label="Rotate globe"
        data-longitude={view.longitude.toFixed(3)}
        data-latitude={view.latitude.toFixed(3)}
        data-zoom={view.zoom.toFixed(3)}
        onKeyDown={keyboard}
        onPointerDown={begin}
        onPointerMove={pan}
        onLostPointerCapture={() => {
          anchor.current = null;
        }}
        onPointerCancel={() => {
          anchor.current = null;
        }}
      >
        {globeView && (
          <svg width="100%" height="100%" aria-hidden="true">
            <circle cx={globeView.left} cy={globeView.top} r={globeView.scale} fill="#c2c8ca" />
            <path className="continents" d={globeView.land} />
            <path className="political-lines" d={globeView.borders} />
            {globeView.labels.map(({ name, x, y }) => (
              <text key={name} x={x} y={y} className="region-label">
                {name}
              </text>
            ))}
            {globeView.arcs.map(
              (arc, index) =>
                arc && (
                  <path
                    key={paths[index].from}
                    className="route-line"
                    data-route={index}
                    stroke={paths[index].color}
                    strokeWidth={index === active ? 3 : 1.9}
                    opacity={active === null || index === active ? 1 : 0.31}
                    d={arc}
                  />
                ),
            )}
            {globeView.terminals.map(
              ({ id, label }) =>
                label && (
                  <text key={id} className="port-name" x={label.x} y={label.y}>
                    {id}
                  </text>
                ),
            )}
          </svg>
        )}
      </div>
      {globeView?.terminals.map((port) => (
        <button
          type="button"
          key={port.id}
          className="port"
          data-port={port.id}
          style={{ left: port.x, top: port.y }}
          data-terminal={active !== null && [paths[active].from, paths[active].to].includes(port.id)}
          aria-label={port.id + " " + port.city}
          onPointerEnter={() => point(port.id)}
          onPointerLeave={() => point(null)}
          onFocus={() => point(port.id)}
          onBlur={() => point(null)}
          onClick={() => {
            point(port.id);
            select(null);
            reframe({
              longitude: port.coordinates[0],
              latitude: port.coordinates[1],
              zoom: Math.max(view.zoom, 1.55),
            });
          }}
        />
      ))}
      {station && (
        <output
          style={{ left: clamp(station.x, 75, size.width - 75), top: Math.max(4, station.y - 47) }}
          className="port-info"
        >
          <b>{station.id}</b> {station.city}
        </output>
      )}
      <section ref={summary} className="flight-summary">
        <button
          type="button"
          className="flight-title"
          aria-expanded={expanded}
          aria-label="All routes"
          onClick={() => expand(!expanded)}
        >
          Flight paths
          <ChevronDown size={15} />
        </button>
        <p>Great-circle distances</p>
        <div className="flight-facts">
          <span>
            <b>{paths.length}</b>Routes
          </span>
          <span>
            <b>{Object.keys(airports).length}</b>Airports
          </span>
          <span>
            <b>{format(Math.max(...paths.map((path) => path.kilometers)))}</b>Max km
          </span>
        </div>
        {paths.slice(0, expanded ? paths.length : 3).map((path, index) => (
          <button
            type="button"
            className="flight-row"
            key={path.from}
            aria-label={path.from + " to " + path.to}
            aria-pressed={active === index}
            onClick={() => centerRoute(index)}
          >
            <i style={{ backgroundColor: path.color }} />
            {path.from} → {path.to}
            <span>{format(path.kilometers)} km</span>
          </button>
        ))}
      </section>
      <div className="flight-controls">
        <button type="button" aria-label="Zoom in" disabled={view.zoom >= 3.8} onClick={() => zoom(1.5)}>
          <Plus size={17} />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          disabled={view.zoom <= 0.65}
          onClick={() => zoom(1 / 1.5)}
        >
          <Minus size={17} />
        </button>
        <button type="button" aria-label="Reset globe" onClick={reset}>
          <Compass size={17} />
        </button>
      </div>
      <div className="flight-credit">Natural Earth · OurAirports</div>
    </section>
  );
}
