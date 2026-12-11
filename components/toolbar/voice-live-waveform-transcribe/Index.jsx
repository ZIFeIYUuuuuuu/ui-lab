import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
export default function Index() {
  const rec = useRef(null),
    [active, setActive] = useState(false),
    [words, setWords] = useState(""),
    [note, setNote] = useState(""),
    [value, setValue] = useState("");
  useEffect(() => () => rec.current?.abort(), []);
  function listen() {
    if (active) {
      rec.current.stop();
      return;
    }
    const API = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!API) {
      setNote("当前浏览器不支持语音识别");
      return;
    }
    const r = new API();
    rec.current = r;
    r.lang = "zh-CN";
    r.interimResults = true;
    r.continuous = true;
    r.onstart = () => {
      setActive(true);
      setNote("正在聆听…");
    };
    r.onend = () => setActive(false);
    r.onerror = (e) => setNote("录音不可用 · " + e.error);
    r.onresult = (e) =>
      setWords(Array.from(e.results, (a) => a[0].transcript).join(""));
    setWords("");
    setNote("正在请求麦克风…");
    try {
      r.start();
    } catch {
      setNote("无法启动麦克风");
    }
  }
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="studio antialiased"
    >
      <style>{`.studio{width:min(100%,460px);background:white;border:1px solid #dadce0;border-radius:18px;padding:15px;color:#202124;font:14px system-ui}.studio header,.studio footer,.track,.voice,.frames,.wave{display:flex;align-items:center;gap:8px}.studio h2{font-size:17px;font-weight:500;margin:0}.studio header{margin-bottom:12px}.studio header em{width:9px;height:9px;border-radius:50%;background:#1a73e8}.studio figure,.quad button{position:relative;overflow:hidden;border-radius:9px;margin:0;height:106px;background:#e8f0fe}.layer{position:absolute;inset:0;width:100%;height:100%}.studio i{position:absolute;top:0;bottom:0;width:3px;background:#91c2ff;pointer-events:none}.studio footer{margin-top:11px}.studio footer span,.studio p{color:#5f6368;font-size:12px}.studio footer span,.studio input{margin-right:auto}.studio button{border-radius:15px;padding:5px 12px;background:#e8f0fe;color:#041e49;cursor:pointer;font-size:12px}.studio footer button:last-child,.voice button{background:#1a73e8;color:white}.studio button:disabled{opacity:.5;cursor:default}.quad{display:grid;gap:4px}.studio small{position:absolute;bottom:4px;left:5px;color:white;background:#041e49;border-radius:5px;padding:1px 5px}.frames figure{flex:1;height:82px}.studio progress{width:100%;height:6px;accent-color:#1a73e8}.track{margin:6px 0}.track span{width:44px}.wave{flex:1;gap:2px}.wave b,.voice b{flex:1;border-radius:3px;background:#1a73e8}.voice{height:45px}.studio input{min-width:0;border:1px solid #dadce0;border-radius:8px;padding:5px}`}</style>
      <header>
        <em />
        <h2>实时语音转写</h2>
      </header>
      <div className="voice">
        <button onClick={listen}>{active ? "停止" : "麦克风"}</button>
        {Array.from({ length: 12 }, (_, i) => (
          <motion.b
            key={i}
            animate={{ height: active ? [5, 12 + (i % 5) * 4, 5] : 5 }}
            transition={{
              repeat: active ? Infinity : 0,
              duration: 0.45 + (i % 3) * 0.13,
            }}
          />
        ))}
      </div>
      <p aria-live="polite">{words || note || "点击麦克风开始说话"}</p>
      <footer>
        <input
          aria-label="转写文本"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button
          disabled={!words}
          onClick={() => {
            rec.current?.stop();
            setValue(words);
          }}
        >
          确认填入
        </button>
      </footer>
    </motion.section>
  );
}
