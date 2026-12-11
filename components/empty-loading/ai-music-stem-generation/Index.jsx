import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
export default function Index() {
  const [p, setP] = useState(0),
    [run, setRun] = useState(true),
    [version, setVersion] = useState(0);
  useEffect(() => {
    if (!run || p === 100) return;
    const timer = setTimeout(() => setP(Math.min(100, p + 2)), 100);
    return () => clearTimeout(timer);
  }, [run, p]);
  function restart() {
    setVersion((v) => v + 1);
    setP(0);
    setRun(true);
  }
  const [muted, setMuted] = useState([false, false, false]);
  const audio = useRef(null);
  function stopAudio() {
    if (audio.current) {
      audio.current.close();
      audio.current = null;
    }
  }
  useEffect(() => stopAudio, []);
  function toggle(index) {
    const next = muted.map((value, i) => (i === index ? !value : value));
    stopAudio();
    const ctx = new AudioContext();
    audio.current = ctx;
    next.forEach((silent, track) => {
      if (silent) return;
      const seconds = 2,
        buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let j = 0; j < samples.length; j++) {
        const t = j / ctx.sampleRate,
          beat = t % 0.5,
          phase = 2 * Math.PI * t * [196, 54, 294][track];
        samples[j] =
          track === 1
            ? 0.16 * Math.sin(phase) * Math.exp(-beat * 24)
            : 0.055 *
              (Math.sin(phase) +
                0.32 * Math.sin(phase * (track === 0 ? 3 : 2))) *
              Math.sin(Math.PI * beat * 2);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(ctx.destination);
      source.start();
    });
    setMuted(next);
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
        <h2>分轨生成</h2>
      </header>
      {["人声", "鼓点", "合成器"].map((name, i) => {
        const n = Math.min(100, Math.round(p * (1 + i * 0.1)));
        return (
          <div className="track" key={name}>
            <span>{name}</span>
            <div className="wave">
              {Array.from({ length: 42 }, (_, k) => (
                <b
                  key={k}
                  style={{
                    height: 4 + Math.abs(Math.sin(k * (i + 1))) * 17,
                    background:
                      (k / 42) * 100 < n && !muted[i] ? "#1a73e8" : "#dadce0",
                  }}
                />
              ))}
            </div>
            <button
              disabled={p < 100}
              aria-pressed={muted[i]}
              onClick={() => toggle(i)}
            >
              {p < 100 ? n + "%" : muted[i] ? "启用" : "静音"}
            </button>
          </div>
        );
      })}
      <footer>
        <span>{p === 100 ? "分轨已就绪" : "正在生成分轨"}</span>
        <button
          onClick={() => {
            stopAudio();
            setMuted([false, false, false]);
            restart();
          }}
        >
          重新生成
        </button>
      </footer>
    </motion.section>
  );
}
