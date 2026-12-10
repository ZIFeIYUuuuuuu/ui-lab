import React, { useState } from "react";

function Demo() {
  const [active, setActive] = useState(null);
  return <h1 aria-label="Rhythm" style={{fontFamily:"system-ui"}} onPointerLeave={() => setActive(null)}>
    {Array.from("Rhythm", (c, i) => {
      const strength = active === null ? 0 : Math.max(0, 1 - Math.abs(i-active)/3);
      return <span key={i} onPointerEnter={() => setActive(i)} style={{transition:"all .35s ease",fontWeight:250+650*strength,fontVariationSettings:`"wght" ${250+650*strength}`,transform:`translateY(${-6*strength}px)`}}>{c}</span>;
    })}
  </h1>;
}

export default function Index() {
  return <main><style>{`main{min-height:calc(100dvh - 2rem);display:grid;place-items:center;background:#f8f9fa;color:#182331;font-family:system-ui,sans-serif;text-align:center}button{cursor:pointer}.action{margin-top:20px;color:#1a73e8;font-size:14px}h1,.word{margin:0;font-size:54px;font-weight:730;line-height:1;letter-spacing:-.045em}h1 span{display:inline-block;text-align:center}`}</style><Demo /></main>;
}
