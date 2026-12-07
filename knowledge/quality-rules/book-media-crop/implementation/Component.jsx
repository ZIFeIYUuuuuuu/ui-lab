import React from "react";
import { MediaCropInspection } from "../../../shared/quality-book/Media.jsx";
import "./styles.css";

export default function Component({ avoid = false }) {
  return <section className="fn-lab" aria-label="图片比例与最差局部对比"><MediaCropInspection avoid={avoid} /></section>;
}
