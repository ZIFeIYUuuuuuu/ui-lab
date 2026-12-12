import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
function Scene({ variant = 0 }) {
  const tone = ["#94b9ec", "#b6cbeb", "#adc6df", "#88abdb"][variant % 4];
  return (
    <svg
      viewBox="0 0 360 110"
      preserveAspectRatio="none"
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      <rect width="360" height="110" fill="#e8f0fe" />
      <circle cx={78 + (variant % 4) * 53} cy="32" r="17" fill="white" />
      <path d="M0 85Q60 15 120 55T235 48T360 60V110H0" fill={tone} />
      <path d="M0 90Q90 80 155 55T285 70T360 50V110H0" fill="#6194d2" />
      <path d="M0 76Q80 49 152 84T360 68V110H0" fill="#315e94" />
      <path
        d="M215 69Q152 83 208 88T177 110H132Q227 91 188 86T215 69"
        fill="#d3e3fd"
      />
    </svg>
  );
}
export default function Index() {
  const [p, setP] = useState(0),
    [run, setRun] = useState(false),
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
  const canvas = useRef(null),
    mask = useRef(null),
    [marked, mark] = useState(false),
    [region, setRegion] = useState("");
  function brush(e) {
    const c = canvas.current,
      r = c.getBoundingClientRect(),
      ctx = c.getContext("2d"),
      x = ((e.clientX - r.left) * c.width) / r.width,
      y = ((e.clientY - r.top) * c.height) / r.height;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 21);
    g.addColorStop(0, "rgba(100,170,255,.8)");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(x - 21, y - 21, 42, 42);
    mark(true);
  }
  function clear() {
    canvas.current.getContext("2d").clearRect(0, 0, 600, 160);
    mark(false);
  }
  function paint() {
    setRegion(canvas.current.toDataURL());
    clear();
    restart();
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
        <h2>局部换色预览</h2>
      </header>
      <figure>
        <Scene />
        {region && (
          <div
            className="layer"
            style={{
              background: "#547db8",
              mixBlendMode: "multiply",
              maskImage: `url(${region})`,
              maskSize: "100% 100%",
              clipPath: `inset(0 ${100 - p}% 0 0)`,
            }}
          />
        )}
        <canvas
          ref={canvas}
          width="600"
          height="160"
          className="layer"
          style={{ touchAction: "none" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            brush(e);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1) brush(e);
          }}
        />
        {run && p < 100 && <i style={{ left: p + "%" }} />}
      </figure>
      <footer>
        <span>画笔遮罩</span>
        <button onClick={clear}>清除遮罩</button>
        <button disabled={!marked} onClick={paint}>
          预览换色
        </button>
      </footer>
    </motion.section>
  );
}
