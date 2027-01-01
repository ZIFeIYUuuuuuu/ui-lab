import React, { useState } from "react";
import { PencilLine, Check } from "lucide-react";
import "./style.css";

export default function WrapCompare({ initialTitle = "A better way to share your work" }) {
  const [headline, setHeadline] = useState(initialTitle);
  const [width, setWidth] = useState(220);
  const [guides, setGuides] = useState(true);
  const [editing, setEditing] = useState(false);
  return (
    <section className="wrap-compare" aria-label="Headline wrapping">
      <div className="wrap-columns" data-guides={guides}>
        {["wrap", "balance"].map((wrap) => (
          <div key={wrap} className="wrap-column">
            <header>title : {wrap}</header>
            <div className="wrap-measure" style={{ width }}>
              <div>
                <strong style={{ textWrap: wrap }}>{headline}</strong>
                <p>Small changes in the last line can make a title easier to read.</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      {editing && (
        <input
          type="text"
          aria-label="Headline"
          value={headline}
          autoFocus
          maxLength={85}
          onChange={(event) => setHeadline(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape" || event.key === "Enter") {
              event.preventDefault();
              setEditing(false);
            }
          }}
        />
      )}
      <footer>
        <label>
          Width
          <input
            type="range"
            min={140}
            max={300}
            value={width}
            aria-label="Width"
            onChange={(event) => setWidth(event.target.valueAsNumber)}
          />
          <output>{width}px</output>
        </label>
        <button onClick={() => setGuides(!guides)}>{guides ? "Hide" : "Show"} guides</button>
        <button
          aria-label={editing ? "Finish editing" : "Edit headline"}
          onClick={() => setEditing(!editing)}
        >
          {editing ? <Check /> : <PencilLine />}
        </button>
      </footer>
    </section>
  );
}
