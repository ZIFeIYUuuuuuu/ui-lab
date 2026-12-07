import React, { useState } from "react";
import AvatarEditor from "react-avatar-editor";
import "./styles.css";
export default function ImageFocusCaption({ avoid = false }) {
  const [center, setCenter] = useState({ x: 0.5, y: 0.36 });
  return (
    <section className="fn-lab">
      <figure
        style={{
          position: "relative",
          width: "min(100%, 260px)",
          margin: "8px auto",
          "--qmedia-y": center.y,
        }}
      >
        <AvatarEditor
          image="/grace-hopper.jpg"
          width={240}
          height={130}
          border={6}
          scale={1.7}
          position={center}
          onPositionChange={setCenter}
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            cursor: "grab",
          }}
        />
        <figcaption
          style={{
            position: "absolute",
            bottom: 8,
            left: 8,
            padding: "2px 8px",
            color: "#fff",
            background: avoid ? "transparent" : "rgba(7,20,14,.83)",
            pointerEvents: "none",
          }}
        >
          人物档案 · Grace Hopper
        </figcaption>
      </figure>
      <output>
        照片焦点 {Math.round(center.x * 100)}%, {Math.round(center.y * 100)}%
      </output>
    </section>
  );
}
