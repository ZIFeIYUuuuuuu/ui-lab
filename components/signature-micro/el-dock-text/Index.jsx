import React, { useState } from "react";
import { motion } from "motion/react";

function Demo() {
  const [x, setX] = useState(null);
  return <h1 aria-label="WAVES" onPointerMove={e => setX(e.clientX - e.currentTarget.getBoundingClientRect().left)} onPointerLeave={() => setX(null)}>
    {Array.from("WAVES", (letter, i) => {
      const strength = x === null ? 0 : Math.exp(-((x - (i + .5) * 58) ** 2) / 1300);
      return <motion.span key={i} style={{width:58, transformOrigin:"bottom"}} animate={{scaleY:1 + strength * .45, color:`rgb(${30-4*strength},${41+74*strength},${59+173*strength})`}} transition={{type:"spring", stiffness:180, damping:19}}>{letter}</motion.span>;
    })}
  </h1>;
}

export default function Index() {
  return <main><style>{`main{min-height:calc(100dvh - 2rem);display:grid;place-items:center;background:#f8f9fa;color:#182331;font-family:system-ui,sans-serif;text-align:center}button{cursor:pointer}.action{margin-top:20px;color:#1a73e8;font-size:14px}h1,.word{margin:0;font-size:54px;font-weight:730;line-height:1;letter-spacing:-.045em}h1 span{display:inline-block;text-align:center}`}</style><Demo /></main>;
}
