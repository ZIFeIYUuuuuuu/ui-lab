import React, { useState } from "react";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import "./styles.css";

export default function HardEdgeNavigation({ avoid = false }) {
  const [page, set] = useState(0);
  return (
    <section className="fn-lab">
      <article style={{ padding: 24, background: "#e7eee2" }}>
        {["印刷排期", "工坊资料", "交付清单"][page]}
      </article>
      <BottomNavigation
        showLabels
        value={page}
        onChange={(_, v) => set(v)}
        style={{ borderTop: avoid ? "none" : "3px solid #4f6757" }}
      >
        {["排期", "资料", "清单"].map((s) => (
          <BottomNavigationAction label={s} key={s} />
        ))}
      </BottomNavigation>
    </section>
  );
}
