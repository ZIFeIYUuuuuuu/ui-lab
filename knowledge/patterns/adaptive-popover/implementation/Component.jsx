import React, { useState } from "react";
import Popover from "@mui/material/Popover";
export default function SeatRoster({ fixedCoordinates = false }) {
  const [anchor, set] = useState(null),
    [edge, setEdge] = useState(false);
  return (
    <section className="fn-lab">
      <label>
        <input
          type="checkbox"
          checked={edge}
          onChange={(e) => setEdge(e.target.checked)}
        />
        将席位移到右侧
      </label>
      <div style={{ textAlign: edge ? "right" : "left" }}>
        <button onClick={(e) => set(e.currentTarget)}>打开项目名单</button>
      </div>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => set(null)}
        anchorReference={fixedCoordinates ? "anchorPosition" : "anchorEl"}
        anchorPosition={{ top: 145, left: 80 }}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <article style={{ padding: 18 }}>
          <h3>项目名单</h3>
          <ul>
            <li>编辑 · 文稿</li>
            <li>印务 · 制版</li>
            <li>工艺 · 装订</li>
          </ul>
          <button onClick={() => set(null)}>关闭名单</button>
        </article>
      </Popover>
    </section>
  );
}
