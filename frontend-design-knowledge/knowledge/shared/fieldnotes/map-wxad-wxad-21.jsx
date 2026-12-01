import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [large, setLarge] = useState(false);
  return (
    <>
      <button
        aria-expanded={large}
        onClick={() => setLarge(!large)}
        style={{
          width: large ? "100%" : "46%",
          transition: avoid ? "none" : "width 260ms ease-out",
        }}
      >
        <img
          key={avoid ? String(large) : "portrait"}
          alt="Grace Hopper 肖像"
          src="/grace-hopper.jpg"
          style={{
            width: "100%",
            height: large ? 190 : 94,
            objectFit: "cover",
            objectPosition: avoid && large ? "center bottom" : "center 24%",
            transition: "height 260ms",
          }}
        />
        {large ? "返回概览" : "查看肖像"}
      </button>
    </>
  );
}
