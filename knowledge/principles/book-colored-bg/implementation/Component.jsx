import React, { useState } from "react";
import { ColorArea, ColorThumb, parseColor } from "react-aria-components";
import "./styles.css";

export default function TintedSurfaceSampler({ avoid = false }) {
  const [color, set] = useState(parseColor("hsl(155, 42%, 83%)"));
  const ink = color.toFormat("hsl").withChannelValue("lightness", 25);
  return (
    <section className="fn-lab">
      <ColorArea
        aria-label="面板底色"
        colorSpace="hsl"
        xChannel="saturation"
        yChannel="lightness"
        value={color}
        onChange={set}
        style={({ defaultStyle }) => ({
          ...defaultStyle,
          width: 180,
          height: 110,
        })}
      >
        <ColorThumb
          style={{ width: 12, height: 12, border: "2px solid #222" }}
        />
      </ColorArea>
      <article style={{ padding: 16, background: color.toString() }}>
        <strong>校样已保存</strong>
        <p style={{ color: avoid ? "#70808c" : ink.toString() }}>
          本周四交付印厂
        </p>
      </article>
    </section>
  );
}
