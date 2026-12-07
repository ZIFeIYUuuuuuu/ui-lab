import React, { useState } from "react";
import SwipeableDrawer from "@mui/material/SwipeableDrawer";
import "./styles.css";

export default function LayeredSwipeChecklist({ avoid = false }) {
  const [open, set] = useState(false),
    [saved, save] = useState([]),
    [draft, edit] = useState([]),
    [dark, theme] = useState(false);
  function begin() {
    edit(saved);
    set(true);
  }
  return (
    <section className="fn-lab">
      <label>
        <input
          type="checkbox"
          checked={dark}
          onChange={(e) => theme(e.target.checked)}
        />
        暗色主题
      </label>
      <button onClick={begin}>打开校对清单</button>
      <SwipeableDrawer
        anchor="right"
        open={open}
        onOpen={begin}
        onClose={() => set(false)}
        disableSwipeToOpen={false}
        slotProps={{
          backdrop: {
            style: { background: avoid ? "transparent" : "#122d2266" },
          },
          paper: {
            style: {
              width: "min(85vw,360px)",
              padding: 18,
              background: dark ? "#25322c" : "white",
              color: dark ? "white" : "#25322c",
              boxShadow: avoid ? "none" : undefined,
            },
          },
        }}
      >
        <h3>校对清单</h3>
        {["封面", "正文", "装订", "签收"].map((s) => (
          <label key={s}>
            <input
              type="checkbox"
              checked={draft.includes(s)}
              onChange={() =>
                edit(
                  draft.includes(s)
                    ? draft.filter((x) => x !== s)
                    : [...draft, s],
                )
              }
            />
            {s}
          </label>
        ))}
        <button
          onClick={() => {
            save(draft);
            set(false);
          }}
        >
          保存清单
        </button>
        <button onClick={() => set(false)}>取消</button>
      </SwipeableDrawer>
      <output>{saved.join("、") || "尚无已选项目"}</output>
    </section>
  );
}
