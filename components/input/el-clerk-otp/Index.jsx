import React, { useState } from "react";

function Demo() {
  const [code, setCode] = useState("");
  const [cursor, setCursor] = useState(0);
  return <section><label className="slots">
    <input aria-label="六位验证码" autoComplete="one-time-code" inputMode="numeric" value={code} onSelect={e => setCursor(e.target.selectionStart)} onChange={e => {const value=e.target.value.replace(/[^0-9]/g,"").slice(0,6); setCode(value); setCursor(value.length);}}/>
    {Array.from({length:6}, (_, i) => <span key={i} className={i===cursor ? "active" : ""}>{code[i]}</span>)}
  </label><button className="action" onClick={() => {setCode(String(Math.floor(100000+Math.random()*900000)));setCursor(6);}}>填满演示</button></section>;
}

export default function Index() {
  return <main><style>{`main{min-height:calc(100dvh - 2rem);display:grid;place-items:center;background:#f8f9fa;color:#182331;font-family:system-ui,sans-serif;text-align:center}button{cursor:pointer}.action{margin-top:20px;color:#1a73e8;font-size:14px}.slots{display:flex;position:relative;gap:7px}.slots input{position:absolute;inset:0;width:100%;height:100%;opacity:0;z-index:1}.slots span{position:relative;width:39px;height:49px;display:grid;place-items:center;background:white;border:1px solid #dae1e8;border-radius:8px;font-size:23px}.slots .active{border-color:#87b7fa;box-shadow:inset 0 0 10px #1a73e822}.active:after{content:"";position:absolute;bottom:5px;width:17px;height:2px;background:#1a73e8;animation:blink 1s alternate infinite}@keyframes blink{to{opacity:.2}}`}</style><Demo /></main>;
}
