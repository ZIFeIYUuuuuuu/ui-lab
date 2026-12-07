import React, { useState } from "react";
import Avatar from "boring-avatars";
const families = ["bauhaus", "beam", "marble", "ring", "pixel", "sunset"];
export default function SeededMarks({ avoid = false }) {
  const [seed, setSeed] = useState("312");
  return (
    <section className="fn-lab">
      <label>
        纹样种子
        <input
          type="number"
          value={seed}
          onChange={(e) => setSeed(e.target.value)}
        />
      </label>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 56px)",
          gap: 8,
        }}
      >
        {families.map((v, i) => (
          <Avatar
            key={v}
            size={56}
            name={seed + ":" + i}
            variant={avoid ? v : "bauhaus"}
            colors={["#143c35", "#3d7566", "#9cbf9f", "#e6c880", "#f5eedd"]}
            square
          />
        ))}
      </div>
      <output>种子 {seed}</output>
    </section>
  );
}
