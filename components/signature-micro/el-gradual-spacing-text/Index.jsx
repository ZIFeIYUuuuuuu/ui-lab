import React, { useState } from "react";
import { motion } from "motion/react";

function Demo() {
  const [round, setRound] = useState(0);
  return <section><h1 key={round}>{Array.from("Unfold", (c,i) => <motion.span key={i} initial={{opacity:0,x:-18,marginRight:-5}} animate={{opacity:1,x:0,marginRight:5}} transition={{duration:.65,delay:i*.08}}>{c}</motion.span>)}</h1><button className="action" onClick={() => setRound(round+1)}>重播</button></section>;
}

export default function Index() {
  return <main><style>{`main{min-height:calc(100dvh - 2rem);display:grid;place-items:center;background:#f8f9fa;color:#182331;font-family:system-ui,sans-serif;text-align:center}button{cursor:pointer}.action{margin-top:20px;color:#1a73e8;font-size:14px}h1,.word{margin:0;font-size:54px;font-weight:730;line-height:1;letter-spacing:-.045em}h1 span{display:inline-block;text-align:center}`}</style><Demo /></main>;
}
