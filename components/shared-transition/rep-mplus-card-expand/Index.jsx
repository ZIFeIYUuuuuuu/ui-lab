import React, { useState, useRef, useEffect } from "react";
import { motion, MotionConfig } from "motion/react";
import "./style.css";
const desert = new URL("./assets/desert.jpg", import.meta.url).href;
const song = new URL("./assets/song.mp3", import.meta.url).href;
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
    fetch(song)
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

  const [time, tick] = useState(0),
    [playing, play] = useState(false);
  return (
    <motion.main
      layout
      className={"panel " + (n ? "open" : "")}
      transition={{ type: "spring", stiffness: 330, damping: 30 }}
    >
      <motion.button layout onClick={() => set(!n)}>
        <motion.img layout src={desert} alt="Toggle player" />
        <motion.div layout>
          <b>Sun Drift</b>
          <small>Amber　·　Loop 01</small>
        </motion.div>
      </motion.button>
      <audio
        ref={ref}
        preload="auto"
        onTimeUpdate={(e) => tick(e.target.currentTime)}
        onPlay={() => play(true)}
        onPause={() => play(false)}
      />
      {n && (
        <>
          <input
            type="range"
            max="24"
            step=".01"
            value={time}
            onChange={(e) => (ref.current.currentTime = +e.target.value)}
          />
          <small>
            0:{String(Math.floor(time)).padStart(2, "0")}　　　 /　　　 0:24
          </small>
        </>
      )}
      <div className="row">
        {n && (
          <button onClick={() => (ref.current.currentTime -= 5)}>−5</button>
        )}
        <button
          onClick={() => (playing ? ref.current.pause() : ref.current.play())}
        >
          {playing ? "Ⅱ" : "▶"}
        </button>
        {n && (
          <button onClick={() => (ref.current.currentTime += 5)}>+5</button>
        )}
      </div>
    </motion.main>
  );
}
