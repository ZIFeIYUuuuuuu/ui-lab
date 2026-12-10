import React, { useState } from "react";
import { motion } from "motion/react";

function Demo() {
  const [round, setRound] = useState(0);
  return <button aria-label="重播双行标题" onClick={() => setRound(round+1)}><div key={round}>{["OPEN","SPACE"].map((word,i) => <motion.div className="word" key={word} initial={{opacity:0,y:i?-14:14}} animate={{opacity:1,y:i?5:-5}} transition={{duration:1.2}} style={{color:i?"#1a73e8":undefined}}>{word}</motion.div>)}</div></button>;
}

export default function Index() {
  return <main><style>{`main{min-height:calc(100dvh - 2rem);display:grid;place-items:center;background:#f8f9fa;color:#182331;font-family:system-ui,sans-serif;text-align:center}button{cursor:pointer}.action{margin-top:20px;color:#1a73e8;font-size:14px}h1,.word{margin:0;font-size:54px;font-weight:730;line-height:1;letter-spacing:-.045em}h1 span{display:inline-block;text-align:center}`}</style><Demo /></main>;
}
