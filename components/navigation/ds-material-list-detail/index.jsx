import React, { useState } from "react";
import { ArrowLeft, Inbox, NotebookPen, Star, Archive } from "lucide-react";
import "./style.css";

const sections = [
  ["Type scale", "Use a smaller supporting line to keep the title easy to scan."],
  ["Layout regions", "Keep the current item selected when the list and detail panes separate."],
  ["Touch targets", "Make a small icon easier to tap by expanding the area around it."],
  ["Reading order", "Keep adjacent information together when a column moves below the list."],
];
const modes = [
  ["Compact", 390],
  ["Medium", 720],
  ["Expanded", 960],
];
export default function AdaptiveNotebook() {
  const [mode, change] = useState(2);
  const [selected, show] = useState(1);
  const [detail, open] = useState(false);
  const [starred, toggle] = useState([]);
  const split = mode === 2;
  const [title, body] = sections[selected];
  const pinned = starred.includes(selected);
  const togglePin = () =>
    toggle(pinned ? starred.filter((index) => index !== selected) : [...starred, selected]);
  return (
    <main className="foundation adaptive-list">
      <section className="notebook" data-mode={mode} data-split={split}>
        {mode > 0 && (
          <aside>
            <Inbox size={19} />
            <NotebookPen size={17} />
            <Archive size={17} />
          </aside>
        )}
        {(split || !detail) && (
          <div className="note-list spec-scroll">
            <h3>Field notes</h3>
            {sections.map(([name], index) => (
              <button
                key={name}
                aria-pressed={selected === index}
                onClick={() => {
                  show(index);
                  open(true);
                }}
              >
                <span>{name}</span>
                {starred.includes(index) && <Star size={14} fill="currentColor" />}
              </button>
            ))}
          </div>
        )}
        {(split || detail) && (
          <div className="note-detail spec-scroll">
            <header>
              {!split && (
                <button onClick={() => open(false)} aria-label="Back to notes">
                  <ArrowLeft size={17} />
                </button>
              )}
              <small>Note 0{selected + 1}</small>
              <button aria-label="Pin note" aria-pressed={pinned} onClick={togglePin}>
                <Star size={17} fill={pinned ? "currentColor" : "none"} />
              </button>
            </header>
            <h2>{title}</h2>
            <p>{body}</p>
          </div>
        )}
      </section>
      <footer className="controls">
        <div className="options">
          {modes.map(([name], index) => (
            <button key={name} aria-pressed={mode === index} onClick={() => change(index)}>
              {name}
            </button>
          ))}
        </div>
        <output>{modes[mode][1]} dp</output>
      </footer>
    </main>
  );
}
