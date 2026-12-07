import React, { useState } from "react";
import Rating from "@mui/material/Rating";
import "./styles.css";

export default function QualityWeightVote({ avoid = false }) {
  const [stars, setStars] = useState(3);
  const size = 14 + stars * 3;
  return (
    <section className="fn-lab">
      <h3>封面用纸评审</h3>
      <div className="fn-row" style={{ alignItems: "center" }}>
        <Rating
          value={stars}
          onChange={(_, v) => v && setStars(v)}
          max={5}
          size="large"
          getLabelText={(v) => v + " 星"}
          style={{ fontSize: size, color: avoid ? "#18291b" : "#799387" }}
        />
        <strong>本周印件</strong>
      </div>
      <output>
        印刷适配评价 {stars} 星 · 标记 {size}px
      </output>
    </section>
  );
}
