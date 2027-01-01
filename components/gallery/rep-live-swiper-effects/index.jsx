import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Material, Shutters, Expo, wrap, geometry, photographs } from "./effects";
import "./style.css";

const renderers = { Material, Shutters, Expo };
const numbered = (value) => String(value).padStart(2, "0");

export default function StudioEffects({ initialEffect = "Material", onChange }) {
  const [effect, setEffect] = useState(
    Object.hasOwn(renderers, initialEffect) ? initialEffect : "Material",
  );
  const [progress, setProgress] = useState(0);
  const [width, setWidth] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [settled, setSettled] = useState(true);
  const gesture = useRef(null);
  const destination = useRef(0);
  const motion = useRef(null);
  const position = useRef(0);
  const deck = useRef(null);
  const Frame = renderers[effect];
  const current = wrap(Math.round(progress));

  useLayoutEffect(() => {
    const view = deck.current;
    const measure = () => setWidth(view.clientWidth);
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    measure();
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => cancelAnimationFrame(motion.current), []);
  function paint(value) {
    position.current = value;
    setProgress(value);
  }
  function finish(value, mode = effect) {
    const index = wrap(value);
    destination.current = index;
    paint(index);
    setSettled(true);
    onChange?.({ effect: mode, index, title: photographs[index].title });
  }
  function snap(value) {
    cancelAnimationFrame(motion.current);
    const origin = position.current;
    destination.current = value;
    if (Math.abs(origin - value) < 0.001 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish(value);
      return;
    }
    setSettled(false);
    const started = performance.now();
    const draw = (time) => {
      const mix = Math.max(0, Math.min(1, (time - started) / 300));
      if (mix === 1) {
        finish(value);
        return;
      }
      paint(origin + (value - origin) * (1 - (1 - mix) ** 3));
      motion.current = requestAnimationFrame(draw);
    };
    motion.current = requestAnimationFrame(draw);
  }
  function choose(next) {
    if (next === effect) return;
    cancelAnimationFrame(motion.current);
    gesture.current = null;
    setDragging(false);
    setEffect(next);
    finish(destination.current, next);
  }
  function begin(event) {
    if (event.button !== 0 || gesture.current) return;
    cancelAnimationFrame(motion.current);
    const view = deck.current;
    view.setPointerCapture(event.pointerId);
    view.focus({ preventScroll: true });
    const goal = event.target.closest("[data-photo]")?.dataset.photo;
    gesture.current = {
      id: event.pointerId,
      initial: event.clientX,
      start: position.current,
      last: event.clientX,
      when: event.timeStamp,
      velocity: 0,
      goal,
    };
    setDragging(true);
    setSettled(false);
  }
  function move(event) {
    const capture = gesture.current;
    if (!capture || capture.id !== event.pointerId) return;
    const { step } = geometry(effect, width);
    const delta = capture.initial - event.clientX;
    capture.velocity = (capture.last - event.clientX) / Math.max(1, event.timeStamp - capture.when);
    capture.last = event.clientX;
    capture.when = event.timeStamp;
    if (Math.abs(delta) > 4) capture.moved = true;
    if (capture.moved) paint(capture.start + delta / step);
  }
  function release(event, cancel = false) {
    const capture = gesture.current;
    if (!capture || capture.id !== event.pointerId) return;
    gesture.current = null;
    setDragging(false);
    if (cancel) {
      snap(Math.round(capture.start));
      return;
    }
    if (!capture.moved && capture.goal) {
      const actual = photographs.findIndex((photo) => photo.title === capture.goal);
      const relative = actual - wrap(Math.round(capture.start));
      const loop = photographs.length;
      snap(
        Math.round(capture.start) +
          (relative > loop / 2 ? relative - loop : relative < -loop / 2 ? relative + loop : relative),
      );
      return;
    }
    const change = position.current - capture.start;
    const flick =
      event.timeStamp - capture.when < 90 &&
      Math.abs(capture.velocity) > 0.42 &&
      Math.abs(change) > 0.08;
    const target =
      flick && Math.abs(change) < 0.5
        ? Math.round(capture.start) + Math.sign(change)
        : Math.round(position.current);
    snap(target);
  }
  function navigate(event) {
    if (gesture.current) return;
    const keys = {
      ArrowLeft: destination.current - 1,
      ArrowRight: destination.current + 1,
      Home: 0,
      End: photographs.length - 1,
    };
    if (Object.hasOwn(keys, event.key)) {
      event.preventDefault();
      snap(keys[event.key]);
    }
  }
  return (
    <section className="studio-deck" data-effect={effect} data-settled={settled}>
      <div
        className="studio-stage"
        ref={deck}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Studio photographs"
        data-dragging={dragging}
        data-index={current}
        onKeyDown={navigate}
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={(event) => release(event)}
        onLostPointerCapture={(event) => release(event, true)}
        onPointerCancel={(event) => release(event, true)}
      >
        {width > 0 && <Frame width={width} progress={progress} />}
      </div>
      <footer>
        <div className="studio-effects" role="group" aria-label="Transition effect">
          {Object.keys(renderers).map((name) => (
            <button type="button" key={name} aria-pressed={effect === name} onClick={() => choose(name)}>
              {name}
            </button>
          ))}
        </div>
        <div className="studio-navigation">
          <output aria-live="polite" aria-label="Current photograph">
            <span>{numbered(current + 1)}</span> / {numbered(photographs.length)}
          </output>
          <button
            type="button"
            aria-label="Previous photograph"
            onClick={() => snap(destination.current - 1)}
          >
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            aria-label="Next photograph"
            onClick={() => snap(destination.current + 1)}
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </footer>
    </section>
  );
}
