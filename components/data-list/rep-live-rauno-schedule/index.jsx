import React, { useRef, useState } from "react";
import "./style.css";

const hours = [1, 2, 3, 4, 5];
const format = (slot) => Math.floor(slot / 4 + 1) + (slot % 4 ? ":" + (slot % 4) * 15 : "") + " PM";

export default function ScheduleSelection({ onSelect }) {
  const [anchor, setAnchor] = useState(null);
  const [cursor, setCursor] = useState(0);
  const [pointer, setPointer] = useState(null);
  const [line, setLine] = useState(false);
  const timeline = useRef(null);
  const from = Math.min(cursor, anchor);
  const to = Math.max(cursor, anchor);
  const range = format(from) + " - " + format(to);
  function locate(event) {
    const bounds = timeline.current.getBoundingClientRect();
    const progress = (event.clientY - bounds.top) / bounds.height;
    const slot = Math.max(0, Math.min(16, Math.round(progress * 16)));
    setPointer({
      left: ((event.clientX - bounds.left) / bounds.width) * 100 + "%",
      top: progress * 100 + "%",
    });
    setCursor(slot);
    return slot;
  }
  function commit(slot) {
    if (anchor !== null && slot !== anchor) {
      onSelect?.({ start: 780 + Math.min(anchor, slot) * 15, end: 780 + Math.max(anchor, slot) * 15 });
    }
    setAnchor(null);
  }
  function navigate(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (anchor === null) setAnchor(cursor);
      else commit(cursor);
    } else if (event.key === "Escape" && anchor !== null) {
      event.preventDefault();
      setAnchor(null);
    } else if (["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      setLine(true);
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setCursor(
        event.key === "Home" ? 0 : event.key === "End" ? 16 : Math.min(16, Math.max(0, cursor + delta)),
      );
    }
  }
  return (
    <div
      className="schedule-select"
      onPointerMove={(event) => {
        if (!event.isPrimary) return;
        locate(event);
        if (anchor === null) setLine(false);
      }}
      onPointerLeave={() => {
        setPointer(null);
        setLine(false);
      }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setAnchor(locate(event));
      }}
      onPointerUp={(event) => {
        if (!event.isPrimary) return;
        commit(locate(event));
        setLine(event.pointerType === "mouse");
      }}
      onPointerCancel={() => {
        setAnchor(null);
        setPointer(null);
      }}
      onBlur={() => {
        setAnchor(null);
        setLine(false);
      }}
      role="slider"
      aria-label="Select a time range. Enter starts or finishes selection."
      tabIndex={0}
      aria-valuemin={0}
      aria-valuemax={16}
      aria-valuenow={cursor}
      aria-valuetext={anchor === null ? format(cursor) : range}
      onKeyDown={navigate}
    >
      <div ref={timeline} className="schedule-grid">
        {hours.map((hour, index) => (
          <span key={hour} style={{ top: index * 25 + "%" }}>
            {hour} PM
          </span>
        ))}
        <div
          className="schedule-cursor"
          data-line={anchor !== null || line || undefined}
          style={
            anchor !== null || line ? { top: cursor * 6.25 + "%", left: 0 } : pointer || { opacity: 0 }
          }
        />
        {anchor !== null && from !== to && (
          <div
            className="schedule-range"
            style={{ top: from * 6.25 + "%", height: (to - from) * 6.25 + "%" }}
          >
            <span>{range}</span>
            {to - from >= 3 && <strong>New Event</strong>}
          </div>
        )}
      </div>
    </div>
  );
}
