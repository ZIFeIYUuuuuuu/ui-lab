import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { ChevronDown, CircleCheck, Sparkles } from "lucide-react";
export default function Widget() {
  const [open, toggle] = state(true),
    [text, type] = state("Design for clarity and design for trust."),
    [out, set] = state([]);
  effect(() => {
    let words,
      unique,
      i = 0;
    set([]);
    let id = setInterval(() => {
      let result;
      if (i === 0) {
        words = text.toLowerCase().match(/[a-z0-9]+/g) || [];
        result = words.length + " words";
      } else if (i === 1) {
        unique = new Set(words);
        result = unique.size + " unique terms";
      } else {
        result = words.length - unique.size + " repetitions";
        clearInterval(id);
      }
      i++;
      set((a) => [...a, result]);
    }, 1050);
    return () => clearInterval(id);
  }, [text]);
  return (
    <section className="craft-ai-thinking">
      <article className="box">
        <input
          aria-label="English text"
          value={text}
          onChange={(e) => type(e.target.value)}
        />
        <button
          className="row"
          onClick={() => toggle(!open)}
          aria-expanded={open}
        >
          <Sparkles />
          <b>{out.length === 3 ? "Analysis complete" : "Analyzing text…"}</b>
          <ChevronDown
            className="end"
            style={{ rotate: open ? "180deg" : "0deg" }}
          />
        </button>
        <div className={open ? "steps show" : "steps"}>
          {["Tokenize", "Group terms", "Count repeats"].map((x, i) => (
            <div className="row" key={x}>
              {out[i] ? (
                <CircleCheck />
              ) : (
                <i className={i === out.length ? "pulse" : ""} />
              )}
              {x}
              <small className="end">{out[i]}</small>
            </div>
          ))}
        </div>
        <footer>
          <div style={{ width: out.length * 33.333 + "%" }} />
        </footer>
      </article>
    </section>
  );
}
