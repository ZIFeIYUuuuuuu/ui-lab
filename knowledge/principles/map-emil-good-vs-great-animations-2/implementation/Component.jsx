import React from "react";
import { HoverCard } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function EdgeProvenance({ avoid = false }) {
  return (
    <DemoTheme>
      <section className="fn-lab">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: 12,
          }}
        >
          {["左侧批注", "右侧批注"].map((name, i) => (
            <HoverCard
              key={name}
              events={{ hover: true, focus: true, touch: true }}
              closeOnEscape
              position={i ? "bottom-end" : "bottom-start"}
              withArrow
              openDelay={80}
              closeDelay={120}
              transitionProps={{
                transition: avoid
                  ? "pop-bottom-left"
                  : i
                    ? "pop-top-right"
                    : "pop-top-left",
                duration: 200,
              }}
            >
              <HoverCard.Target>
                <button>{name}</button>
              </HoverCard.Target>
              <HoverCard.Dropdown>来自{name}的审校意见</HoverCard.Dropdown>
            </HoverCard>
          ))}
        </div>
      </section>
    </DemoTheme>
  );
}
