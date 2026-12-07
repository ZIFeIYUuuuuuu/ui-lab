import React from "react";
import { ColumnModes } from "../../../shared/quality-book/Spacing.jsx";
import "./styles.css";

export default function Component({ avoid = false }) {
  return <section className="fn-lab" aria-label="固定、限宽和流体按内容选用"><ColumnModes avoid={avoid} /></section>;
}
