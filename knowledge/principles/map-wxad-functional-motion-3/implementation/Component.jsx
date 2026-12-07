import React, { useState } from "react";
import * as Nav from "@radix-ui/react-navigation-menu";
import "./styles.css";

export default function SharedNavShell({ avoid = false }) {
  const [value, set] = useState("");
  return (
    <Nav.Root
      value={value}
      onValueChange={set}
      style={{ position: "relative" }}
    >
      <Nav.List className="fn-row">
        {["文档", "工具", "团队"].map((s) => (
          <Nav.Item value={s} key={s}>
            <Nav.Trigger>{s}</Nav.Trigger>
            <Nav.Content>
              <Nav.Link
                href={
                  "/#/knowledge/" +
                  {
                    文档: "principle/action-hierarchy",
                    工具: "recipe/toolbar-button",
                    团队: "recipe/contextual-dialog",
                  }[s]
                }
              >
                查看{s}规则
              </Nav.Link>
            </Nav.Content>
          </Nav.Item>
        ))}
      </Nav.List>
      <Nav.Viewport
        key={avoid ? value : "shell"}
        style={{ padding: value ? 16 : 0, background: "#e9eee5" }}
      />
    </Nav.Root>
  );
}
