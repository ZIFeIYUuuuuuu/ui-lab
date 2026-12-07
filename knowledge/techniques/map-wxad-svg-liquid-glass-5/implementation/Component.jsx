import React, { useRef, useState } from "react";
import LiquidGlass from "liquid-glass-react";
import "./styles.css";

export default function GlassInspection({ avoid = false }) {
  const [effect, setEffect] = useState(true),
    area = useRef(null);
  return (
    <section className="fn-lab">
      <label>
        <input
          type="checkbox"
          role="switch"
          checked={effect}
          onChange={(e) => setEffect(e.target.checked)}
        />
        SVG 滤镜
      </label>
      <div
        ref={area}
        style={{
          height: 180,
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(125deg,#223025,#a5aa96 50%,#35443b)",
          borderRadius: 12,
        }}
      >
        {effect ? (
          <LiquidGlass
            mouseContainer={area}
            displacementScale={75}
            blurAmount={0.12}
            cornerRadius={20}
            padding="12px 22px"
            style={{ position: "absolute", left: "50%", top: "50%" }}
          >
            <strong>校样已签收</strong>
          </LiquidGlass>
        ) : (
          <span
            style={{
              position: "absolute",
              left: "25%",
              top: "35%",
              padding: 14,
              background: avoid ? "transparent" : "#f2f5ed",
              color: avoid ? "#65725b" : "#25352a",
            }}
          >
            校样已签收
          </span>
        )}
      </div>
      <output>{effect ? "玻璃表面" : "已切换静态回退"}</output>
    </section>
  );
}
