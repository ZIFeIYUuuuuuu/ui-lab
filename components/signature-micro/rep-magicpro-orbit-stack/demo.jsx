import React from "react";
import "./styles.css";
import * as Icon from "lucide-react";
export default function Demo() {
  const groups = [
      [
        Icon.Database,
        Icon.Cloud,
        Icon.Terminal,
        Icon.Globe,
        Icon.Cpu,
        Icon.Layers,
      ],
      [Icon.Code, Icon.Bot, Icon.Workflow, Icon.Zap],
    ],
    names = [
      ["Database", "Cloud", "Terminal", "Web", "Compute", "Layers"],
      ["Code", "Agent", "Workflow", "Power"],
    ];
  return (
    <section className="rep-magicpro-orbit-stack">
      <div className="system">
        <strong>
          <Icon.Box size={32} />
        </strong>
        {[0, 1].map((k) => (
          <div className="orbit" key={k}>
            {groups[k].map((Item, j) => (
              <button
                aria-label={names[k][j]}
                style={{
                  left:
                    50 +
                    50 * Math.cos((j * 2 * Math.PI) / groups[k].length) +
                    "%",
                  top:
                    50 +
                    50 * Math.sin((j * 2 * Math.PI) / groups[k].length) +
                    "%",
                }}
                key={j}
              >
                <Item size={22} />
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
