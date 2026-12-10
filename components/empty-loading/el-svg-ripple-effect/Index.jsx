import React, { useState } from "react";

function Demo() {
  const [scanning, setScanning] = useState(true);
  return <button aria-label={scanning?"暂停扫描":"继续扫描"} aria-pressed={scanning} onClick={() => setScanning(!scanning)}><svg width="204" height="204" viewBox="0 0 200 200">{[28,46,65,84].map((r,i) => <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#1a73e8" style={{transformOrigin:"100px 100px",animation:`ripple 2s ${i*.16}s infinite`,animationPlayState:scanning?"running":"paused",opacity:.25}}/>)}<circle cx="100" cy="100" r="14" fill="#1a73e8"/><circle cx="100" cy="100" r="4" fill="white"/></svg></button>;
}

export default function Index() {
  return <main><style>{`main{min-height:calc(100dvh - 2rem);display:grid;place-items:center;background:#f8f9fa;color:#182331;font-family:system-ui,sans-serif;text-align:center}button{cursor:pointer}.action{margin-top:20px;color:#1a73e8;font-size:14px}@keyframes ripple{0%,100%{transform:scale(1);opacity:.18}50%{transform:scale(1.12);opacity:.64}}`}</style><Demo /></main>;
}
