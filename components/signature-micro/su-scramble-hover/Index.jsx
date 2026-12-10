import React, { useState, useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
function Word({ word }) {
  const [label, set] = useState(word),
    timer = useRef();
  useEffect(() => () => clearInterval(timer.current), []);
  function decode() {
    clearInterval(timer.current);
    let step = 0;
    function tick() {
      set(
        [...word]
          .map((c, i) =>
            i < step / 2
              ? c
              : String.fromCharCode(65 + Math.floor(Math.random() * 26)),
          )
          .join(""),
      );
      if (++step > word.length * 2 + 1) clearInterval(timer.current);
    }
    tick();
    timer.current = setInterval(tick, 28);
  }
  return (
    <button
      aria-label={word}
      onPointerEnter={decode}
      onClick={decode}
      className="flex items-center justify-between px-2 py-2 border-b border-slate-200 hover:text-blue-600 font-mono text-xl"
    >
      {label}
      <ArrowUpRight size={17} />
    </button>
  );
}
export default function Menu() {
  return (
    <nav className="grid w-56">
      {["Projects", "Journal", "Contact"].map((word) => (
        <Word key={word} word={word} />
      ))}
    </nav>
  );
}
