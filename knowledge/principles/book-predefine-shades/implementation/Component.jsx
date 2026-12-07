import React from "react";
import { RoleAnchors } from "../../../shared/quality-book/Color.jsx";
import "./styles.css";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="从组件角色反推色阶锚点">
      <RoleAnchors avoid={avoid} />
    </section>
  );
}
