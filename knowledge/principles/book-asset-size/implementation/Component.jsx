import React, { useState } from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import "./styles.css";

export default function AssetInspection({ avoid = false }) {
  const [size, set] = useState(100);
  return (
    <section className="fn-lab">
      <label>
        目标宽度{" "}
        <input
          type="range"
          min="48"
          max="220"
          value={size}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <TransformWrapper minScale={1} maxScale={6}>
        {({ zoomIn, resetTransform }) => (
          <>
            <button onClick={() => zoomIn()}>检查像素</button>
            <button onClick={() => resetTransform()}>回到交付尺寸</button>
            <TransformComponent>
              <img
                width={avoid ? 240 : size}
                src="/grace-hopper.jpg"
                alt="校样肖像"
              />
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </section>
  );
}
