import React, { useState } from "react";
import { ChevronRight } from "lucide-react";

function Demo() {
  const labels = ["新功能上线", "版本更新", "公开预览"];
  const [index, setIndex] = useState(0);
  return <button className="pill badge" onClick={() => setIndex((index + 1) % labels.length)}>
    <svg aria-hidden="true" viewBox="0 0 210 50"><rect x="1" y="1" width="208" height="48" rx="24" fill="none" stroke="#1a73e8" strokeWidth="2" pathLength="100" strokeDasharray="11 89"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="3s" repeatCount="indefinite"/></rect></svg>
    <i className="dot pulse"/><span>{labels[index]}</span><ChevronRight size={16}/>
  </button>;
}

export default function Index() {
  return <main><style>{`main{min-height:calc(100dvh - 2rem);display:grid;place-items:center;background:#f8f9fa;color:#182331;font-family:system-ui,sans-serif;text-align:center}button{cursor:pointer}.action{margin-top:20px;color:#1a73e8;font-size:14px}.dot{position:relative;width:9px;height:9px;border-radius:50%;background:#1a73e8}.pulse:before{content:"";position:absolute;inset:0;border-radius:inherit;background:inherit;animation:ping 1.7s infinite}.muted{background:#9aa4ae}@keyframes ping{to{transform:scale(2.7);opacity:0}}.pill{position:relative;display:flex;align-items:center;justify-content:center;gap:14px;border-radius:40px;background:white;border:1px solid #dbe1e8;padding:14px 22px;font-weight:600;box-shadow:0 3px 10px #1629440a;transition:transform .2s}.pill:hover{transform:scale(1.035)}.pill:active{transform:scale(.98)}small{color:#637385;border-left:1px solid #ddd;padding-left:12px}.badge{width:210px;height:50px}.badge svg:first-child{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}`}</style><Demo /></main>;
}
