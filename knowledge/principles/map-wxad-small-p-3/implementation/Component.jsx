import React, { useState } from "react";
import { GridList, GridListItem } from "react-aria-components";
import "./styles.css";

export default function AnchoredConversation({ avoid = false }) {
  const [key, set] = useState("封面"),
    [sent, send] = useState("");
  return (
    <section className="fn-lab">
      <GridList
        aria-label="作品画板"
        selectionMode="single"
        selectedKeys={[key]}
        onSelectionChange={(v) => set([...v][0])}
      >
        {["封面", "页码", "正文"].map((s) => (
          <GridListItem
            id={s}
            key={s}
            style={({ isSelected }) => ({
              border: "1px solid",
              padding: 8,
              background: isSelected ? "#dce8d7" : "white",
            })}
          >
            {s}
          </GridListItem>
        ))}
      </GridList>
      <button onClick={() => send(avoid ? "这里" : key)}>引用选中对象</button>
      <output>{sent && "请核对「" + sent + "」"}</output>
    </section>
  );
}
