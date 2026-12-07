import React from "react";
import { SpacingTokens } from "../../../shared/quality-book/Spacing.jsx";
import "./styles.css";

export default function Component({ avoid = false }) {
  return <section className="fn-lab" aria-label="间距和尺寸采用有区分度的尺度"><SpacingTokens avoid={avoid} /></section>;
}
