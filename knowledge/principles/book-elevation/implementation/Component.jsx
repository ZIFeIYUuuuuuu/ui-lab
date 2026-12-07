import React from "react";
import { ElevationInspection } from "../../../shared/quality-book/Depth.jsx";
import "./styles.css";

export default function Component({ avoid = false }) {
  return <section className="fn-lab" aria-label="阴影要与相对高程一致"><ElevationInspection avoid={avoid} /></section>;
}
