import React, { useState } from "react";
import { ChevronDown, Layers, FileText, SquareDashed } from "lucide-react";
import "./style.css";
const ramp = [2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160];
function Step({ name, value, change, range }) {
  return (
    <label>
      {name}
      <select value={value} onChange={(event) => change(Number(event.target.value))}>
        {range.map((size) => (
          <option key={size} value={size}>
            {String(ramp.indexOf(size) + 1).padStart(2, "0")} · {size}px
          </option>
        ))}
      </select>
    </label>
  );
}
export default function Density() {
  const [row, set] = useState(4),
    [group, space] = useState(16);
  const [closed, collapse] = useState([]);
  return (
    <main className="foundation carbon-lab">
      <section
        className="density-view spec-scroll"
        style={{ "--row": row + "px", "--group": group + "px" }}
      >
        {["Workspace", "Library"].map((name, index) => {
          const folded = closed.includes(name);
          return (
            <div key={name} className="density-group">
              <button
                aria-expanded={!folded}
                onClick={() =>
                  collapse(folded ? closed.filter((tag) => tag !== name) : [...closed, name])
                }
              >
                <ChevronDown size={16} />
                {name}
              </button>
              {!folded && (
                <div className="density-items">
                  <span>
                    <Layers size={14} />
                    {index ? "Pattern collections" : "Project boards"}
                  </span>
                  <span>
                    <FileText size={14} />
                    {index ? "Reference pages" : "Draft notes"}
                  </span>
                  <span>
                    <SquareDashed size={14} />
                    {index ? "Spacing tokens" : "Saved views"}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </section>
      <footer className="controls">
        <Step name="Rows" value={row} change={set} range={ramp.slice(0, 7)} />
        <Step name="Groups" value={group} change={space} range={ramp} />
      </footer>
    </main>
  );
}
