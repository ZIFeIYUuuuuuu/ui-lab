import React, { useState } from "react";
import "./styles.css";
import * as Icon from "lucide-react";
export default function Demo() {
  const [active, set] = useState(1);
  const labels = ["Overview", "Projects", "Inbox", "Team", "Settings"],
    icons = [Icon.House, Icon.Folder, Icon.Inbox, Icon.Users, Icon.Settings];
  return (
    <section className="rep-acet-sidebar-expand">
      <div className="panel row">
        <nav>
          <strong>
            <Icon.Layers />
            Strata
          </strong>
          {icons.map((Item, j) => (
            <button
              aria-label={labels[j]}
              aria-pressed={j === active}
              key={j}
              onClick={() => set(j)}
            >
              <Item />
              {labels[j]}
            </button>
          ))}
        </nav>
        <article>
          <small>Workspace　 /　 01</small>
          <h2>{labels[active]}</h2>
          {labels
            .filter((_, j) => j !== active)
            .map((x, j) => (
              <div className="row" key={x}>
                <Icon.Folder size={17} />
                {x}
                <small>0{j + 2}</small>
              </div>
            ))}
        </article>
      </div>
    </section>
  );
}
