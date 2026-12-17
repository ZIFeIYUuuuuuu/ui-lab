import React, { useState, useRef, useEffect } from "react";
import { MotionConfig } from "motion/react";
import "./style.css";
const note = new URL("./assets/note.mp3", import.meta.url).href;
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  useEffect(() => {
    const audio = ref.current;
    let url,
      done = false;
    fetch(note)
      .then((r) => r.blob())
      .then((blob) => {
        if (!done) {
          url = URL.createObjectURL(blob);
          audio.src = url;
        }
      });
    return () => {
      done = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  const [n, set] = useState(0);
  const ref = useRef(null);

  const [bars, load] = useState([]),
    [playing, play] = useState(false);
  useEffect(() => {
    let ctx = new OfflineAudioContext(1, 1, 22050);
    fetch(note)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((buffer) => {
        let samples = buffer.getChannelData(0),
          size = Math.floor(samples.length / 72);
        load(
          Array.from({ length: 72 }, (_, i) =>
            Math.max(...samples.slice(i * size, (i + 1) * size).map(Math.abs)),
          ),
        );
      });
  }, []);
  useEffect(() => {
    if (!playing) return;
    let id = setInterval(() => set(ref.current.currentTime), 35);
    return () => clearInterval(id);
  }, [playing]);
  let length = ref.current?.duration || 1,
    f = n / length;
  function seek(e) {
    let r = e.currentTarget.getBoundingClientRect();
    set(
      (ref.current.currentTime =
        length * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))),
    );
  }
  return (
    <main className="panel">
      <h2>Morning note</h2>
      <small>Voice memo　·　 Waterfront</small>
      <audio
        preload="auto"
        ref={ref}
        onPlay={() => play(true)}
        onPause={() => play(false)}
        onEnded={() => set(0)}
      />
      <section
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          seek(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e);
        }}
      >
        {bars.map((v, i) => (
          <i
            key={i}
            style={{
              height: 4 + v * 88,
              background: i / 72 < f ? "#ff6359" : "#acaeb7",
              scale: playing && Math.abs(i / 72 - f) < 0.04 ? "1 1.45" : "1",
            }}
          />
        ))}
        <b style={{ left: f * 100 + "%" }} />
      </section>
      <footer className="row spread">
        <button
          onClick={() => (playing ? ref.current.pause() : ref.current.play())}
        >
          {playing ? "Ⅱ" : "▶"}
        </button>
        {n.toFixed(1)} s
      </footer>
    </main>
  );
}
