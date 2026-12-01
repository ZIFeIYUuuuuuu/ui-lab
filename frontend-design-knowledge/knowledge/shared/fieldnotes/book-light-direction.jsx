import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [up, setUp] = useState(false);
  return (
    <>
      <button aria-pressed={up} onClick={() => setUp(!up)}>
        {up ? "放下" : "抬起"}印章
      </button>
      <div
        style={{
          padding: 22,
          background: "#c7d6c8",
          boxShadow: avoid
            ? "inset 0 -3px 3px #55634c"
            : "inset 0 3px 4px #55634c",
        }}
      >
        <div
          className="fn-paper"
          style={{
            transform: up ? "translateY(-5px)" : "none",
            boxShadow: avoid
              ? "0 2px 3px #44554455"
              : up
                ? "0 10px 14px #19302255,0 2px 4px #19302222"
                : "0 1px 2px #19302266,0 3px 4px #19302222",
            borderTop: "2px solid white",
          }}
        >
          印刷室 · 校对章
        </div>
      </div>
    </>
  );
}
