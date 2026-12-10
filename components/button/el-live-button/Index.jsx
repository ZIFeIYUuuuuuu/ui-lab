import React, { useState } from "react";

function Demo() {
  const [count, setCount] = useState(0);
  const live = count % 2 === 0;
  return <button className="pill" aria-pressed={live} onClick={() => setCount(count + 1)}>
    <i className={live ? "dot pulse" : "dot muted"} />{live ? "直播中" : "已暂停"}<small>{String(count).padStart(2, "0")}</small>
  </button>;
}

export default function Index() {
  return <main><style>{`main{min-height:calc(100dvh - 2rem);display:grid;place-items:center;background:#f8f9fa;color:#182331;font-family:system-ui,sans-serif;text-align:center}button{cursor:pointer}.action{margin-top:20px;color:#1a73e8;font-size:14px}.dot{position:relative;width:9px;height:9px;border-radius:50%;background:#1a73e8}.pulse:before{content:"";position:absolute;inset:0;border-radius:inherit;background:inherit;animation:ping 1.7s infinite}.muted{background:#9aa4ae}@keyframes ping{to{transform:scale(2.7);opacity:0}}.pill{position:relative;display:flex;align-items:center;justify-content:center;gap:14px;border-radius:40px;background:white;border:1px solid #dbe1e8;padding:14px 22px;font-weight:600;box-shadow:0 3px 10px #1629440a;transition:transform .2s}.pill:hover{transform:scale(1.035)}.pill:active{transform:scale(.98)}small{color:#637385;border-left:1px solid #ddd;padding-left:12px}`}</style><Demo /></main>;
}
