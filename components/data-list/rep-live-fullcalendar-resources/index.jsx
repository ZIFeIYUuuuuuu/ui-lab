import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Plus, Trash2, X } from "lucide-react";
import {
  arrange,
  buildings,
  clamp,
  clock,
  datesFor,
  dayKey,
  initialEvents,
  moveEntry,
  offset,
  roomNames,
  ticks,
} from "./schedule";
import "./style.css";

const dateLabel = (date, options) => date.toLocaleDateString("en-US", options);
const slots = Array.from({ length: ticks }, (_, index) => index);
const initialSlot = 2;

function Editor({ entry, onSave, onDelete, onClose }) {
  const popup = useRef(null);
  const [draft, setDraft] = useState(entry);
  useEffect(() => {
    popup.current.showModal();
    popup.current.querySelector("input").focus();
  }, []);
  const close = () => {
    popup.current.close();
    onClose();
  };
  const change = (updates) => setDraft((current) => ({ ...current, ...updates }));
  return (
    <dialog
      ref={popup}
      className="booking-editor"
      aria-labelledby="booking-label"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.title.trim()) return;
          onSave({ ...draft, title: draft.title.trim() });
          close();
        }}
      >
        <header>
          <strong id="booking-label">{entry.id ? "Edit event" : "Add event"}</strong>
          <button type="button" aria-label="Close editor" onClick={close}>
            <X size={17} />
          </button>
        </header>
        <label>
          Title
          <input
            required
            maxLength={72}
            value={draft.title}
            onChange={(event) => change({ title: event.target.value })}
          />
        </label>
        <label>
          Room
          <select value={draft.room} onChange={(event) => change({ room: event.target.value })}>
            {roomNames.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className="booking-times">
          <label>
            From
            <select
              value={draft.start}
              onChange={(event) => {
                const start = Number(event.target.value);
                change({ start, length: Math.min(draft.length, ticks - start) });
              }}
            >
              {slots.map((slot) => (
                <option key={slot} value={slot}>
                  {clock(slot)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Until
            <select
              value={draft.start + draft.length}
              onChange={(event) => change({ length: Number(event.target.value) - draft.start })}
            >
              {slots.slice(draft.start).map((slot) => (
                <option key={slot} value={slot + 1}>
                  {clock(slot + 1)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <footer>
          {entry.id && (
            <button
              type="button"
              aria-label="Delete event"
              onClick={() => {
                onDelete(entry.id);
                close();
              }}
            >
              <Trash2 size={16} />
            </button>
          )}
          <button className="primary" type="submit" disabled={!draft.title.trim()}>
            Save
          </button>
        </footer>
      </form>
    </dialog>
  );
}

function RangeHeading({ days }) {
  const first = days[0],
    last = days.at(-1);
  const full = dateLabel(first, { year: "numeric", month: "long", day: "numeric" });
  const compact = dateLabel(first, { month: "short", day: "numeric" });
  if (days.length === 1)
    return (
      <strong>
        <span className="long-date">{full}</span>
        <span className="short-date">{compact}</span>
      </strong>
    );
  return (
    <strong>
      {compact} – {dateLabel(last, { month: "short", day: "numeric" })}
    </strong>
  );
}

export default function RoomSchedule({ onChange }) {
  const [today] = useState(() => new Date());
  const [day, setDay] = useState(today);
  const [week, setWeek] = useState(false);
  const [bookings, setBookings] = useState(() => initialEvents(today));
  const [closed, setClosed] = useState([]);
  const [edit, setEdit] = useState(null);
  const [preview, setPreview] = useState(null);
  const gesture = useRef(null);
  const viewport = useRef(null);
  const counter = useRef(bookings.length + 1);
  const days = datesFor(day, week);
  const keys = days.map(dayKey);
  const rooms = buildings
    .filter((building) => !closed.includes(building.name))
    .flatMap((building) => building.rooms.map(([name]) => name));
  const slotWidth = () =>
    viewport.current.querySelector(".time-day").getBoundingClientRect().width / ticks;
  useLayoutEffect(() => {
    const position = () => {
      viewport.current.scrollLeft = week ? keys.indexOf(dayKey(day)) * ticks * slotWidth() : 0;
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, [day, week]);

  function update(next) {
    setBookings(next);
    onChange?.(next);
  }
  function save(entry) {
    const value = {
      id: entry.id || counter.current++,
      room: entry.room,
      day: entry.day,
      start: entry.start,
      length: entry.length,
      title: entry.title,
    };
    const next = entry.id
      ? bookings.map((current) => (current.id === entry.id ? value : current))
      : [...bookings, value];
    update(next);
    setClosed((current) =>
      current.filter(
        (name) =>
          !buildings
            .find((building) => building.name === name)
            ?.rooms.some(([room]) => room === value.room),
      ),
    );
  }
  function begin(event, entry) {
    if (event.button !== 0 || gesture.current) return;
    const board = viewport.current;
    board.setPointerCapture(event.pointerId);
    gesture.current = {
      entry,
      resize: Boolean(event.target.closest(".booking-grip")),
      x: event.clientX,
      y: event.clientY,
      scroll: board.scrollLeft,
      pointer: event.pointerId,
      unit: slotWidth(),
    };
  }
  function move(event) {
    const current = gesture.current;
    if (!current || current.pointer !== event.pointerId) return;
    const board = viewport.current;
    const delta = event.clientX - current.x + board.scrollLeft - current.scroll;
    if (!current.candidate && Math.hypot(delta, event.clientY - current.y) < 3) return;
    const hovered = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-room]")
      ?.dataset.room;
    current.candidate = moveEntry(
      current.entry,
      Math.round(delta / current.unit),
      current.resize,
      keys,
      hovered || current.candidate?.room || current.entry.room,
    );
    setPreview(current.candidate);
  }
  function end(event, cancel = false) {
    const current = gesture.current;
    if (!current || current.pointer !== event.pointerId) return;
    gesture.current = null;
    setPreview(null);
    if (cancel) return;
    if (current.candidate) save(current.candidate);
    else setEdit(current.entry);
  }
  function keyboard(event, entry) {
    const keysByDirection = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
    if (!Object.hasOwn(keysByDirection, event.key)) return;
    event.preventDefault();
    const direction = keysByDirection[event.key];
    const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
    const room = rooms[clamp(rooms.indexOf(entry.room) + direction, 0, rooms.length - 1)];
    save(
      moveEntry(
        entry,
        horizontal ? direction : 0,
        event.shiftKey && horizontal,
        keys,
        horizontal ? entry.room : room,
      ),
    );
    requestAnimationFrame(() =>
      viewport.current.querySelector('[data-booking="' + entry.id + '"]')?.focus(),
    );
  }
  function row([room, capacity]) {
    const local = bookings.filter((entry) => entry.room === room);
    const { placed, lanes } = arrange(local, keys);
    const ghost =
      preview?.room === room
        ? { ...preview, offset: keys.indexOf(preview.day) * ticks + preview.start, lane: 0 }
        : null;
    const style = (entry) => ({
      left: "calc(var(--slot) * " + entry.offset + ")",
      top: "calc(var(--bar) * " + entry.lane + " + 1px)",
      width: "calc(var(--slot) * " + entry.length + " - 1px)",
    });
    return (
      <section key={room} className="room-row" data-room={room} style={{ "--lanes": lanes }}>
        <div className="room-side">
          <span>{room}</span>
          <span>{capacity}</span>
        </div>
        <div className="room-ruler">
          {placed.map((entry) => {
            const label = [
              entry.title,
              room,
              entry.day,
              clock(entry.start) + " – " + clock(entry.start + entry.length),
            ].join(", ");
            return (
              <button
                key={entry.id}
                type="button"
                className="booking"
                data-booking={entry.id}
                data-start={entry.start}
                data-length={entry.length}
                data-previewing={entry.id === preview?.id}
                style={style(entry)}
                onKeyDown={(event) => keyboard(event, entry)}
                onPointerDown={(event) => begin(event, entry)}
                onClick={(event) => {
                  if (event.detail === 0) setEdit(entry);
                }}
                aria-label={label}
                title={label}
              >
                <span>{entry.title}</span>
                <i className="booking-grip" />
              </button>
            );
          })}
          {ghost && (
            <span className="booking booking-ghost" style={style(ghost)}>
              {ghost.title}
            </span>
          )}
        </div>
      </section>
    );
  }
  return (
    <section className="resource-schedule" aria-label="Room schedule" data-week={week}>
      <header className="resource-toolbar">
        <button
          className="primary"
          aria-label="Add event"
          onClick={() =>
            setEdit({
              title: "",
              day: dayKey(day),
              room: rooms[0] || roomNames[0],
              start: initialSlot,
              length: 2,
            })
          }
        >
          <Plus size={15} />
          <span>Add Event</span>
        </button>
        <button className="today" onClick={() => setDay(new Date())}>
          Today
        </button>
        <div className="calendar-steps">
          <button aria-label="Previous period" onClick={() => setDay(offset(day, -days.length))}>
            <ChevronLeft size={17} />
          </button>
          <button aria-label="Next period" onClick={() => setDay(offset(day, days.length))}>
            <ChevronRight size={17} />
          </button>
        </div>
        <RangeHeading days={days} />
        <div className="calendar-mode">
          <button aria-pressed={!week} onClick={() => setWeek(false)}>
            Day
          </button>
          <button aria-pressed={week} onClick={() => setWeek(true)}>
            Week
          </button>
        </div>
      </header>
      <div
        ref={viewport}
        className="room-viewport"
        onPointerMove={move}
        onPointerUp={(event) => end(event)}
        onLostPointerCapture={(event) => end(event, true)}
        onPointerCancel={(event) => end(event, true)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && gesture.current) {
            event.preventDefault();
            end({ pointerId: gesture.current.pointer }, true);
          }
        }}
      >
        <div className="room-grid" style={{ "--days": days.length }}>
          <header className="room-row room-heading">
            <div className="room-side">
              <span>Room</span>
              <span>Capacity</span>
            </div>
            {days.map((date) => (
              <div key={dayKey(date)} className="time-day">
                {week && (
                  <b>{dateLabel(date, { weekday: "short", month: "numeric", day: "numeric" })}</b>
                )}
                <div>
                  {slots
                    .filter((slot) => slot % (week ? 6 : 2) === 0)
                    .map((slot) => (
                      <span key={slot}>{clock(slot)}</span>
                    ))}
                </div>
              </div>
            ))}
          </header>
          {buildings.map(({ name, rooms }) => {
            const expanded = !closed.includes(name);
            return (
              <React.Fragment key={name}>
                <div className="room-group">
                  <button
                    aria-expanded={expanded}
                    onClick={() =>
                      setClosed(expanded ? [...closed, name] : closed.filter((item) => item !== name))
                    }
                  >
                    <ChevronDown size={14} />
                    {name}
                  </button>
                </div>
                {expanded && rooms.map(row)}
              </React.Fragment>
            );
          })}
        </div>
      </div>
      {edit && (
        <Editor
          entry={edit}
          onSave={save}
          onDelete={(id) => update(bookings.filter((entry) => entry.id !== id))}
          onClose={() => setEdit(null)}
        />
      )}
    </section>
  );
}
