import React, { useState } from "react";
import { ChevronRight, X, Star, Folder } from "lucide-react";
const photo7 = new URL("./assets/7.jpg", import.meta.url).href;
export default function Demo() {
  const [active, setActive] = useState(0);
  const [index, choose] = useState(-1),
    [stars, save] = useState([]),
    projects = ["Studio redesign", "Workspace launch", "Office photography"],
    star = stars.includes(index);
  return (
    <main className="twplus-slideover-detail">
      <header>
        <h2>Recent projects</h2>
        <p>North Studio / Operations</p>
      </header>
      {projects.map((v, i) => (
        <button
          key={v}
          className="item"
          onClick={() => {
            choose(i);
            setActive(0);
          }}
        >
          <Folder />
          <b className="grow">{v}</b>
          {stars.includes(i) && <Star />}
          <ChevronRight />
        </button>
      ))}
      {index >= 0 && (
        <div className="veil" onClick={() => choose(-1)}>
          <aside
            role="dialog"
            aria-label={projects[index]}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Escape" && choose(-1)}
          >
            <div className="spread">
              <h2>{projects[index]}</h2>
              <button autoFocus aria-label="Close" onClick={() => choose(-1)}>
                <X />
              </button>
            </div>
            <img src={photo7} alt="Studio workspace" />
            {["Overview", "Activity"].map((v, i) => (
              <button
                key={v}
                className={active === i ? "primary" : ""}
                onClick={() => setActive(i)}
              >
                {v}
              </button>
            ))}
            <p key={active} className="fade">
              {active
                ? "Alex updated the project brief · 2h ago"
                : [
                    "Review layout proposals and select materials.",
                    "Prepare the opening event and guest list.",
                    "Select a final set of interior shots.",
                  ][index]}
            </p>
            <footer className="spread">
              <button
                onClick={() =>
                  save(
                    star ? stars.filter((x) => x !== index) : [...stars, index],
                  )
                }
              >
                <Star fill={star ? "gold" : "none"} />
                {star ? "Saved" : "Save"}
              </button>
              <button className="primary" onClick={() => choose(-1)}>
                Done
              </button>
            </footer>
          </aside>
        </div>
      )}
    </main>
  );
}
