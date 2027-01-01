import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import emoji from "./assets/emoji.json";
import "./style.css";

const categories = [
  ["Frequently Used", "🕐"],
  ["Smileys & Emotion", "😀"],
  ["People & Body", "👋"],
  ["Animals & Nature", "🐶"],
  ["Food & Drink", "🍎"],
  ["Activities", "⚽"],
  ["Travel & Places", "🚗"],
  ["Objects", "💡"],
  ["Symbols", "🔣"],
  ["Flags", "🏁"],
];
const toneNames = ["Default", "Light", "Medium-Light", "Medium", "Medium-Dark", "Dark"];
const hands = ["✋", "✋🏻", "✋🏼", "✋🏽", "✋🏾", "✋🏿"];
const columns = 6;
const rowSize = 38;
const symbol = (item, tone) => item[3]?.[tone - 1] || item[0];
const all = categories.slice(1).flatMap(([name]) => emoji[name]);
const searchData = all.map((item) => [item, (item[0] + " " + item[1] + " " + item[2]).toLowerCase()]);
function groupRows(collection, category) {
  const rows = [];
  for (let index = 0; index < collection.length; index += columns)
    rows.push({ category, entries: collection.slice(index, index + columns) });
  return rows;
}
const standard = categories.flatMap(([name], index) =>
  index === 0 ? [] : groupRows(emoji[name], index),
);
function filtered(query) {
  const words = query.trim().toLowerCase().split(/\s+/);
  const results = searchData.filter(([, tags]) => words.every((word) => tags.includes(word)));
  return groupRows(
    results.map(([item]) => item),
    -1,
  );
}

export default function EmojiPicker({ onSelect }) {
  const [tone, setTone] = useState(0);
  const [tones, open] = useState(false);
  const [query, search] = useState("");
  const [history, remember] = useState([]);
  const [choice, select] = useState(null);
  const [recent, frequent] = useState(false);
  const [offset, scroll] = useState(0);
  const [cursor, focus] = useState(null);
  const field = useRef(null);
  const menu = useRef(null);
  const list = useRef(null);
  const toneControl = useRef(null);
  const destination = useRef(null);
  const rows = useMemo(() => {
    if (query.trim()) return filtered(query);
    if (recent)
      return groupRows(
        history.map((record) => record.item),
        0,
      );
    return standard;
  }, [query, recent, history]);
  const first = Math.max(0, Math.floor((offset - 6) / rowSize) - 2);
  const currentCategory = recent ? 0 : rows[Math.max(0, Math.round(offset / rowSize))]?.category;
  useLayoutEffect(() => {
    const target = destination.current;
    if (target === null) return;
    destination.current = null;
    const next =
      target < 1
        ? 0
        : Math.max(
            0,
            rows.findIndex((row) => row.category === target),
          );
    list.current.scrollTop = next * rowSize;
    scroll(list.current.scrollTop);
  }, [rows, query, recent]);
  useEffect(() => {
    if (!tones) return;
    menu.current.querySelector('[aria-checked="true"]')?.focus();
    const close = (event) => {
      if (!menu.current?.contains(event.target) && !toneControl.current?.contains(event.target))
        open(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [tones]);
  function pick(item) {
    const actual = symbol(item, tone);
    select({ glyph: actual, name: item[1] });
    remember((previous) => {
      const other = previous.filter((record) => record.item !== item);
      const hits = (previous.find((record) => record.item === item)?.hits || 0) + 1;
      return [{ item, hits }, ...other].sort((left, right) => right.hits - left.hits).slice(0, 36);
    });
    onSelect?.(actual, item[1]);
  }
  function type(value) {
    destination.current = 0;
    frequent(false);
    search(value);
    focus(value.trim() ? [0, 0] : null);
  }
  function category(index) {
    focus(null);
    if (!query && !recent && index > 0) {
      const position = standard.findIndex((row) => row.category === index) * rowSize;
      list.current.scrollTo({
        top: position,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
      return;
    }
    destination.current = index;
    search("");
    frequent(index === 0);
  }
  function keyboard(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      if (!tones && !query) return;
      event.preventDefault();
      event.stopPropagation();
      if (tones) {
        open(false);
        toneControl.current.focus();
      } else type("");
      return;
    }
    if (tones || !rows.length || event.target.closest("nav") || event.target === toneControl.current)
      return;
    const key = event.key;
    let [row, col] = cursor ?? [Math.max(0, Math.round(offset / rowSize)), 0];
    if (key === "Enter" && cursor) {
      event.preventDefault();
      const item = rows[row]?.entries[col];
      if (item) pick(item);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
    if (event.target === field.current && !cursor && key !== "ArrowDown") return;
    event.preventDefault();
    if (key === "ArrowDown" && cursor) row++;
    if (key === "ArrowUp") row--;
    if (key === "ArrowLeft") {
      col--;
      if (col < 0 && row > 0) {
        row--;
        col = rows[row].entries.length - 1;
      }
    }
    if (key === "ArrowRight") {
      col++;
      if (col >= rows[row].entries.length && row < rows.length - 1) {
        row++;
        col = 0;
      }
    }
    if (key === "Home") {
      row = 0;
      col = 0;
    }
    if (key === "End") {
      row = rows.length - 1;
      col = rows[row].entries.length - 1;
    }
    row = Math.max(0, Math.min(rows.length - 1, row));
    col = Math.max(0, Math.min(rows[row].entries.length - 1, col));
    focus([row, col]);
    const area = list.current;
    const next = row * rowSize + 6;
    if (next < area.scrollTop) area.scrollTop = next - 6;
    if (next + rowSize > area.scrollTop + area.clientHeight)
      area.scrollTop = next + rowSize - area.clientHeight;
    scroll(area.scrollTop);
  }
  return (
    <section className="emoji-paper" aria-label="Emoji picker" onKeyDownCapture={keyboard}>
      <header>
        <Search size={16} />
        <input
          ref={field}
          aria-label="Search emoji"
          role="searchbox"
          autoComplete="off"
          placeholder="Search emoji…"
          value={query}
          aria-controls="emoji-grid"
          aria-activedescendant={cursor && rows[cursor[0]] ? "glyph-" + cursor.join("-") : undefined}
          onChange={(event) => type(event.target.value)}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              type("");
              field.current.focus();
            }}
          >
            <X size={13} />
          </button>
        )}
        {choice && (
          <output aria-label="Selected emoji" title={choice.name}>
            {choice.glyph}
          </output>
        )}
        <button
          type="button"
          ref={toneControl}
          className="emoji-tone"
          aria-label="Select skin tone"
          aria-expanded={tones}
          aria-haspopup="menu"
          onClick={() => open(!tones)}
        >
          {hands[tone]}
        </button>
      </header>
      {tones && (
        <div ref={menu} role="menu" className="skin-tones" aria-label="Skin tones">
          {hands.map((hand, index) => (
            <button
              type="button"
              role="menuitemradio"
              key={hand}
              aria-checked={index === tone}
              aria-label={toneNames[index]}
              onClick={() => {
                setTone(index);
                open(false);
                toneControl.current.focus();
              }}
              onKeyDown={(event) => {
                if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
                event.preventDefault();
                menu.current.children[
                  (index + (event.key === "ArrowRight" ? 1 : -1) + hands.length) % hands.length
                ].focus();
              }}
            >
              {hand}
            </button>
          ))}
        </div>
      )}
      <div
        className="emoji-viewport"
        role="grid"
        id="emoji-grid"
        aria-label="Emoji grid"
        aria-rowcount={rows.length}
        aria-colcount={columns}
        tabIndex={0}
        ref={list}
        onScroll={(event) => scroll(event.currentTarget.scrollTop)}
      >
        <div style={{ height: rows.length * rowSize + 12, position: "relative" }}>
          {rows.slice(first, first + 13).map(({ entries }, position) => {
            const row = position + first;
            return (
              <div
                role="row"
                aria-rowindex={row + 1}
                key={row}
                className="emoji-line"
                style={{ top: row * rowSize + 6 }}
              >
                {entries.map((item, index) => {
                  const glyph = symbol(item, tone);
                  return (
                    <button
                      type="button"
                      key={item[0]}
                      role="gridcell"
                      tabIndex={-1}
                      id={"glyph-" + row + "-" + index}
                      aria-label={item[1]}
                      title={item[1]}
                      aria-selected={choice?.glyph === glyph}
                      data-focus={cursor?.[0] === row && cursor?.[1] === index}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        focus([row, index]);
                        pick(item);
                      }}
                    >
                      {glyph}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
        {!rows.length && <p>{recent ? "Choose an emoji to start this list." : "No emoji found"}</p>}
      </div>
      <nav aria-label="Categories">
        {categories.map(([name, icon], index) => (
          <button
            type="button"
            key={name}
            title={name}
            aria-label={name}
            aria-pressed={index === currentCategory}
            onClick={() => category(index)}
          >
            {icon}
          </button>
        ))}
      </nav>
    </section>
  );
}
