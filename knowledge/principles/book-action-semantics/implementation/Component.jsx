import React, { useState } from "react";
import { MenuProvider, MenuButton, Menu, MenuItem } from "@ariakit/react";
import "./styles.css";

export default function TaskStageMenu({ avoid = false }) {
  const [step, set] = useState("校对"),
    [status, report] = useState("");
  return (
    <section className="fn-lab">
      <h3>{step === "校对" ? "校样待签字" : "送印确认"}</h3>
      <button
        onClick={() => (step === "校对" ? set("送印") : report("已交付"))}
      >
        {step === "校对" ? "核对签字" : "确认印刷"}
      </button>
      <MenuProvider>
        <MenuButton style={{ fontWeight: avoid ? 800 : 400 }}>
          更多动作
        </MenuButton>
        <Menu style={{ background: "white", padding: 10 }}>
          <MenuItem onClick={() => set("校对")}>返回校对</MenuItem>
          <MenuItem onClick={() => report("已保留草稿")}>存草稿</MenuItem>
        </Menu>
      </MenuProvider>
      <output>{status}</output>
    </section>
  );
}
