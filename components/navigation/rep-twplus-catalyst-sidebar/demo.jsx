import React, { useState } from "react";
import {
  Check,
  Layers,
  Folder,
  Inbox,
  Settings,
  ChevronDown,
  House,
  ChartColumn,
} from "lucide-react";
const photo0 = new URL("./assets/0.jpg", import.meta.url).href;
export default function Demo() {
  const [active, setActive] = useState(0);
  const [menu, show] = useState(false),
    [team, switchTo] = useState(0),
    [expanded, toggle] = useState(true),
    teams = ["Studio North", "Orbit Labs"];
  return (
    <main className="twplus-catalyst-sidebar">
      <button
        className="spread"
        aria-expanded={menu}
        onClick={() => show(!menu)}
      >
        <i>
          <Layers />
        </i>
        <b className="grow">{teams[team]}</b>
        <ChevronDown />
      </button>
      {menu && (
        <section className="border fade">
          {teams.map((t, i) => (
            <button
              key={t}
              onClick={() => {
                switchTo(i);
                show(false);
                setActive(0);
              }}
            >
              {t}
              {team === i && <Check />}
            </button>
          ))}
        </section>
      )}
      <nav>
        {[House, Inbox, ChartColumn, Settings].map((Icon, i) => (
          <button
            key={i}
            className={active === i ? "on" : ""}
            onClick={() => setActive(i)}
          >
            <Icon />
            {["Home", "Inbox", "Reports", "Settings"][i]}
            {i === 1 && <small>{team ? 7 : 3}</small>}
          </button>
        ))}
      </nav>
      <button
        className="spread"
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
      >
        Projects <ChevronDown />
      </button>
      {expanded && (
        <div className="fade">
          {(team
            ? ["Mobile", "Platform"]
            : ["Website", "Campaigns", "Brand"]
          ).map((t, i) => (
            <button
              key={t}
              className={active === 4 + i ? "on" : ""}
              onClick={() => setActive(4 + i)}
            >
              <Folder />
              {t}
            </button>
          ))}
        </div>
      )}
      <footer className="row">
        <img src={photo0} className="avatar" alt="" />
        <div>
          <b>Olivia Rhye</b>
          <small>olivia@{team ? "orbit" : "north"}.design</small>
        </div>
      </footer>
    </main>
  );
}
