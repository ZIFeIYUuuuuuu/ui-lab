import React from "react";
import { ReducedBorders } from "../../../shared/quality-book/Details.jsx";
import "./styles.css";

export default function Component({ avoid = false }) {
  return <section className="fn-lab" aria-label="先试间距、背景差和阴影做分隔"><ReducedBorders avoid={avoid} /></section>;
}
