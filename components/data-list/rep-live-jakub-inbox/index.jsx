import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlarmClock, Flag, Mail, MailOpen, Mountain, Trash2, Undo2 } from "lucide-react";
import "./style.css";

const notes = [
  {
    name: "Fieldwork",
    subject: "Your invitation",
    excerpt: "The shared album is ready to view.",
    time: "11:24 AM",
    color: "#232323",
  },
  {
    name: "Maya Chen",
    subject: "Proof sheets",
    excerpt: "I marked the shots with softer light.",
    time: "10:16 AM",
    color: "#91a3c9",
  },
  {
    name: "Studio",
    subject: "New scans",
    excerpt: "Three new rolls from the lab.",
    time: "9:41 AM",
    color: "#292929",
  },
];

function MessageRow({ note, open, onSlide, onChange }) {
  const drag = useRef(null);
  const [offset, setOffset] = useState(null);
  const reduced = useReducedMotion();
  const position = offset ?? open;
  const Icon = note.unread ? MailOpen : Mail;
  function down(event) {
    if (event.button !== 0 || drag.current) return;
    const element = event.currentTarget;
    element.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId,
      left: event.clientX,
      origin: open,
      scale: element.getBoundingClientRect().width / element.offsetWidth,
    };
    setOffset(open);
    onSlide(open);
  }
  function move(event) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    const distance = gesture.origin + (event.clientX - gesture.left) / gesture.scale;
    const stretch = Math.max(0, Math.abs(distance) - 116);
    setOffset(Math.sign(distance) * (Math.min(116, Math.abs(distance)) + Math.min(18, stretch * 0.16)));
  }
  function settle(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setOffset(null);
    onSlide(
      event.type === "pointercancel" ? 0 : Math.abs(position) >= 58 ? Math.sign(position) * 116 : 0,
    );
  }
  function keyboard(event) {
    const keys = { ArrowRight: 116, ArrowLeft: -116, Escape: 0, Enter: open ? 0 : -116 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    onSlide(keys[event.key]);
  }
  const actions =
    position > 0
      ? [
          [note.unread ? "Mark read" : "Mark unread", Icon, "#3881ff", "unread"],
          ["Mark for later", AlarmClock, "#9856fa", "later"],
        ]
      : [
          ["Flag message", Flag, "#ff8f00", "flagged"],
          ["Remove message", Trash2, "#ef575f", "removed"],
        ];
  return (
    <div className="swipe-entry" data-position={open}>
      <motion.div
        className="swipe-track"
        animate={{ x: position }}
        initial={false}
        transition={
          offset !== null || reduced ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 36 }
        }
      >
        <div
          className="swipe-mail"
          role="button"
          tabIndex={0}
          aria-expanded={open !== 0}
          aria-label={note.name}
          aria-description="Right for read and reminder flags. Left for flag and remove."
          onKeyDown={keyboard}
          onPointerDown={down}
          onPointerUp={settle}
          onPointerMove={move}
          onPointerCancel={settle}
          onLostPointerCapture={settle}
        >
          <span className="mail-monogram" style={{ background: note.color }}>
            {note.name.includes(" ") ? (
              note.name
                .split(" ")
                .map((word) => word[0])
                .join("")
            ) : (
              <Mountain size={19} />
            )}
          </span>
          <span className="mail-body">
            <span>
              <strong>{note.name}</strong>
              {note.unread && <i />}
              {note.later && <AlarmClock size={12} />}
              {note.flagged && <Flag color="#eb8700" size={13} />}
              <time>{note.time}</time>
            </span>
            <b>{note.subject}</b>
            <small>{note.excerpt}</small>
          </span>
        </div>
        {position !== 0 && (
          <div
            className="mail-actions"
            data-side={position > 0 ? "left" : "right"}
            style={{ opacity: Math.min(1, Math.abs(position) / 90) }}
            inert={!open}
          >
            {actions.map(([label, Symbol, color, key]) => (
              <button
                key={key}
                aria-label={label}
                type="button"
                style={{ background: color }}
                onClick={() => onChange({ ...note, [key]: !note[key] })}
              >
                <Symbol size={20} />
              </button>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function SwipeInbox({ messages = notes, onChange }) {
  const [list, setList] = useState(messages);
  const [active, setActive] = useState(null);
  function update(next) {
    setList(next);
    setActive(null);
    onChange?.(next.filter((item) => !item.removed));
  }
  const missing = list.filter((item) => item.removed).length;
  return (
    <section className="swipe-inbox" aria-label="Inbox">
      {list.map((item, index) =>
        item.removed ? null : (
          <MessageRow
            key={index}
            note={item}
            open={active?.index === index ? active.offset : 0}
            onSlide={(offset) => setActive({ index, offset })}
            onChange={(next) => update(list.map((entry, which) => (which === index ? next : entry)))}
          />
        ),
      )}
      {missing > 0 && (
        <button
          className="mail-restore"
          onClick={() => update(list.map((item) => ({ ...item, removed: false })))}
        >
          <Undo2 size={14} /> Restore {missing}
        </button>
      )}
    </section>
  );
}
