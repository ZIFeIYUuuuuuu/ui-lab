import React, {
  forwardRef,
  useRef,
  useState,
  useEffect,
  useImperativeHandle,
} from "react";
import { drag as d3Drag } from "d3-drag";
import { select } from "d3-selection";
import "../../../shared/phase-two.css";
import "./rotor.css";
/** Native pointer + frame engine. Angles are degrees; sampled speed is deg/ms. */
const Rotor = forwardRef(function Rotor(
  {
    power = 220,
    damping = 24,
    maxDistance = 240,
    rebound = 0.2,
    sensitivity = 0.25,
    precision = false,
    fixedDistance = false,
    jumpOnRegrab = false,
    onTrial = () => {},
  },
  ref,
) {
  const disk = useRef(null),
    surface = useRef(null),
    readout = useRef(null),
    graph = useRef(null),
    angle = useRef(0),
    target = useRef(0),
    frame = useRef(0),
    drag = useRef(null),
    moving = useRef(false),
    trace = useRef([]),
    trial = useRef(null),
    config = useRef({}),
    callback = useRef(onTrial);
  const [selected, setSelected] = useState(0),
    [last, setLast] = useState(null);
  config.current = {
    power,
    damping,
    maxDistance,
    rebound,
    sensitivity,
    precision,
    fixedDistance,
    jumpOnRegrab,
  };
  callback.current = onTrial;
  function index(a) {
    return ((Math.round(a / 30) % 12) + 12) % 12;
  }
  function stop() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    moving.current = false;
  }
  function draw(a, t = performance.now()) {
    angle.current = a;
    if (disk.current) disk.current.style.transform = `rotate(${a}deg)`;
    if (surface.current) {
      surface.current.dataset.angle = a.toFixed(3);
      surface.current.setAttribute("aria-valuenow", String(index(a)));
      surface.current.dataset.motion = moving.current
        ? "settling"
        : drag.current
          ? "dragging"
          : "idle";
    }
    trace.current.push({ t, a });
    if (trace.current.length > 180) trace.current.shift();
    const xs = trace.current,
      first = xs[0]?.t || t,
      min = Math.min(...xs.map((p) => p.a), a) - 2,
      max = Math.max(...xs.map((p) => p.a), a) + 2;
    graph.current?.setAttribute(
      "points",
      xs
        .map(
          (p) =>
            `${((p.t - first) / Math.max(t - first, 1)) * 300},${95 - ((p.a - min) / (max - min)) * 80}`,
        )
        .join(" "),
    );
    if (readout.current)
      readout.current.textContent = `角度 ${a.toFixed(2)}° · 预期落点 ${target.current.toFixed(1)}° · ${moving.current ? "收尾中，可随时重抓" : drag.current ? "拖动中" : "可继续操作"}`;
  }
  function finish(record) {
    moving.current = false;
    draw(target.current);
    setSelected(index(target.current));
    const result = {
      ...record,
      finalAngle: target.current,
      finalIndex: index(target.current),
      trajectory: [...trace.current],
    };
    setLast(result);
    callback.current(result);
  }
  function settle(next, record) {
    stop();
    target.current = next;
    trial.current = record;
    const cfg = config.current;
    trace.current = [];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish(record);
      return;
    }
    moving.current = true;
    draw(angle.current);
    let velocity = 0,
      lastTime = performance.now(),
      start = lastTime;
    const k = 180;
    const d =
      cfg.rebound === 0
        ? Math.max(cfg.damping, 2 * Math.sqrt(k))
        : Math.max(3, cfg.damping * (1 - 0.6 * cfg.rebound));
    function tick(now) {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const delta = angle.current - next;
      velocity += (-k * delta - d * velocity) * dt;
      const value = angle.current + velocity * dt;
      draw(value, now);
      if (
        (Math.abs(delta) < 0.04 && Math.abs(velocity) < 0.08) ||
        now - start > 3500
      ) {
        finish(record);
        return;
      }
      frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }
  function down(e) {
    const regrab = moving.current,
      displayed = angle.current;
    stop();
    if (regrab && config.current.jumpOnRegrab)
      draw(Math.round(target.current / 30) * 30);
    target.current = angle.current;
    drag.current = {
      x: e.clientX,
      start: angle.current,
      samples: [{ t: performance.now(), a: angle.current }],
      regrab,
      displayedBeforeGrab: displayed,
      angleAfterGrab: angle.current,
    };
    trace.current = [];

    draw(angle.current);
  }
  function move(e) {
    if (!drag.current) return;
    const cfg = config.current,
      d = drag.current,
      now = performance.now(),
      a = d.start + (e.clientX - d.x) * cfg.sensitivity;
    d.samples.push({ t: now, a });
    d.samples = d.samples.filter((p) => now - p.t <= 100);
    draw(a, now);
  }
  function release(e, cancelled = false) {
    if (!drag.current) return;
    const d = drag.current;
    drag.current = null;
    const now = performance.now(),
      samples = d.samples,
      lastSample = samples.at(-1),
      firstSample = samples[0];
    let speed = 0;
    if (!cancelled && samples.length > 1 && now - lastSample.t < 110)
      speed =
        (lastSample.a - firstSample.a) /
        Math.max(1, lastSample.t - firstSample.t);
    const cfg = { ...config.current };
    let distance = cfg.fixedDistance
      ? (Math.sign(speed || angle.current - d.start) || 1) * 90
      : speed * cfg.power;
    distance = Math.max(-cfg.maxDistance, Math.min(cfg.maxDistance, distance));
    if (cfg.precision && !cfg.fixedDistance)
      distance = Math.max(-30, Math.min(30, distance));
    if (cancelled) distance = 0;
    const predicted = angle.current + distance,
      next = Math.round(predicted / 30) * 30;
    const record = {
      input: e.pointerType || "pointer",
      cancelled,
      speedDegPerMs: speed,
      fromAngle: d.start,
      releaseAngle: angle.current,
      inertiaDistance: distance,
      predictedAngle: predicted,
      snapTarget: next,
      regrab: d.regrab,
      displayedBeforeGrab: d.displayedBeforeGrab,
      angleAfterGrab: d.angleAfterGrab,
      parameters: cfg,
    };
    if (surface.current) {
      surface.current.dataset.releaseSpeed = speed.toFixed(5);
      surface.current.dataset.distance = distance.toFixed(3);
      surface.current.dataset.predicted = predicted.toFixed(3);
      surface.current.dataset.target = next.toFixed(3);
      surface.current.dataset.regrab = String(d.regrab);
    }
    settle(next, record);
  }
  function step(n) {
    const next =
      (moving.current ? target.current : Math.round(angle.current / 30) * 30) +
      n * 30;
    settle(next, {
      input: "step",
      speedDegPerMs: 0,
      inertiaDistance: 0,
      predictedAngle: next,
      snapTarget: next,
      regrab: moving.current,
      parameters: { ...config.current },
    });
  }
  function reset() {
    stop();
    drag.current = null;
    target.current = 0;
    trace.current = [];
    draw(0);
    setSelected(0);
    setLast(null);
    graph.current?.setAttribute("points", "");
  }
  useEffect(() => {
    const selection = select(surface.current);
    const behavior = d3Drag()
      .container(surface.current)
      .on("start", (event) => down({ clientX: event.x }))
      .on("drag", (event) => move({ clientX: event.x }))
      .on("end", (event) =>
        release(
          {
            pointerType: event.sourceEvent.type.startsWith("touch")
              ? "touch"
              : "mouse",
          },
          event.sourceEvent.type === "touchcancel",
        ),
      );
    selection.call(behavior);
    return () => selection.on(".drag", null);
  }, []);
  useImperativeHandle(ref, () => ({
    step,
    reset,
    getAngle: () => angle.current,
  }));
  useEffect(() => () => stop(), []);
  return (
    <section className="p2-rotor-engine">
      <div className="p2-rotor-pointer" aria-hidden>
        选中停点
      </div>
      <div
        ref={surface}
        role="slider"
        aria-label="可拖动转盘"
        aria-valuemin={0}
        aria-valuemax={11}
        aria-valuenow={selected}
        aria-valuetext={"作品 " + (selected + 1)}
        tabIndex={0}
        className="p2-rotor-surface"
        data-angle="0"
        data-motion="idle"
        onKeyDown={(e) => {
          if (["ArrowRight", "ArrowLeft", "Home"].includes(e.key)) {
            e.preventDefault();
            e.key === "Home" ? reset() : step(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <div ref={disk} className="p2-rotor-disk">
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              style={{
                transform: `rotate(${-i * 30}deg) translateY(-105px) rotate(${i * 30}deg)`,
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
          ))}
        </div>
        <div className="p2-rotor-center">作品 {selected + 1}</div>
      </div>
      <div className="p2-controls">
        <button onClick={() => step(-1)}>上一项</button>
        <button onClick={() => step(1)}>下一项</button>
        <button onClick={reset}>重置转盘</button>
      </div>
      <output ref={readout} className="p2-live">
        角度 0° · 可拖动或用方向键
      </output>
      <svg
        className="p2-graph"
        viewBox="0 0 300 110"
        role="img"
        aria-label="实际角度随时间轨迹"
      >
        <text x="8" y="13">
          实际采样：时间 / 角度
        </text>
        <polyline ref={graph} />
      </svg>
      {last && (
        <button
          onClick={() => {
            const url = URL.createObjectURL(
              new Blob([JSON.stringify(last, null, 2)], {
                type: "application/json",
              }),
            );
            const a = document.createElement("a");
            a.href = url;
            a.download = "rotor-real-trial.json";
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}
        >
          下载最近运行记录
        </button>
      )}
      <pre className="p2-rotor-record">
        {last
          ? JSON.stringify(
              {
                ...last,
                trajectory: `${last.trajectory.length} 个实际采样点（图示）`,
              },
              null,
              2,
            )
          : "松手后记录速度、预测落点、最终选中与重抓状态。"}
      </pre>
    </section>
  );
});
export default Rotor;
