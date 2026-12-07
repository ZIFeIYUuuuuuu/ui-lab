import React from "react";
import { TypefaceSelection } from "../../../shared/quality-scenarios/DesignDecisions.jsx";
import "./styles.css";

export default function Component({ avoid = false }) {
  return <section className="fn-lab" aria-label="按主要使用尺度挑字体"><TypefaceSelection avoid={avoid} /></section>;
}
