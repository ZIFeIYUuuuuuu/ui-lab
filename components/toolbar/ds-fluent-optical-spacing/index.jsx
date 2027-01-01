import React, { useState } from "react";
import { Folder, Mail, Users, Check } from "lucide-react";
import "./style.css";

const tools = [
  ["Mail", Mail],
  ["Team", Users],
  ["Files", Folder],
];
export default function OpticalSpacing() {
  const [pad, set] = useState(2);
  const [selected, activate] = useState(0);
  const [show, mark] = useState(true);
  const gap = 12 - pad;
  return (
    <main className="foundation axis-demo" style={{ "--padding": pad + "px", "--join": gap + "px" }}>
      <section className="axis-work" data-show={show}>
        <div className="axis-example">
          <small>
            <span>Icon inset</span>
            <b>{pad}px</b>
          </small>
          <div className="axis-controls">
            {tools.map(([name, Icon], index) => (
              <button key={name} aria-pressed={selected === index} onClick={() => activate(index)}>
                <i>
                  <Icon size={20} />
                </i>
                <span>{name}</span>
                {index === selected && <Check size={14} />}
              </button>
            ))}
          </div>
          <output>
            {pad}px + {gap}px = 12px
          </output>
        </div>
      </section>
      <footer className="controls">
        <div className="options">
          {[2, 6, 10].map((value) => (
            <button key={value} aria-pressed={pad === value} onClick={() => set(value)}>
              {value}px
            </button>
          ))}
        </div>
        <button aria-pressed={show} onClick={() => mark(!show)}>
          Show guides
        </button>
      </footer>
    </main>
  );
}
