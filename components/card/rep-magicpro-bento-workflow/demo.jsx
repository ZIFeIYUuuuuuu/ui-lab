import React from "react";
import "./styles.css";
import * as Icon from "lucide-react";
export default function Demo() {
  const icons = [
      Icon.Files,
      Icon.Mail,
      Icon.Database,
      Icon.Zap,
      Icon.Cloud,
      Icon.MessageSquare,
    ],
    paths = [
      "M40 36 C135 36 100 120 200 120",
      "M40 120 H200",
      "M40 204 C135 204 100 120 200 120",
      "M200 120 C290 120 255 72 360 72",
      "M200 120 C290 120 255 168 360 168",
    ];
  return (
    <section className="rep-magicpro-bento-workflow">
      <article className="panel">
        <header className="row">
          <Icon.Workflow /> Automations{" "}
          <span className="pill">
            <i className="dot" /> Running
          </span>
        </header>
        <div>
          <svg viewBox="0 0 400 240" preserveAspectRatio="none">
            {paths.map((d, j) => (
              <g key={j}>
                <path d={d} />
                <path
                  d={d}
                  pathLength="100"
                  style={{ animationDelay: -j * 0.78 + "s" }}
                />
              </g>
            ))}
          </svg>
          {icons.map((Item, j) => (
            <span
              key={j}
              style={{
                left: [10, 10, 10, 50, 90, 90][j] + "%",
                top: [15, 50, 85, 50, 30, 70][j] + "%",
              }}
            >
              <Item />
            </span>
          ))}
        </div>
        <h2>Sync every source</h2>
        <p>Collect files, messages and data in one place.</p>
      </article>
    </section>
  );
}
