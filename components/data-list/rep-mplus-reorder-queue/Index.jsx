import React, { useState } from "react";
import { MotionConfig, Reorder, useReducedMotion } from "motion/react";
import { Play, Pause, Headphones } from "lucide-react";
import "./style.css";
const images = [
  new URL("./assets/1518837695005-2083093ee35b.jpg", import.meta.url).href,
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
];

function Example() {
  const reduce = useReducedMotion();
  const [list, set] = useState([0, 1, 2, 3]),
    [active, play] = useState(0);
  return (
    <section>
      <div className="row">
        <Headphones /> Up next
      </div>
      <Reorder.Group values={list} onReorder={set}>
        {list.map((i) => (
          <Reorder.Item
            key={i}
            value={i}
            whileDrag={{ scale: 1.035, backgroundColor: "#404046" }}
            className="row"
          >
            <img src={images[i]} alt="" />
            <div>
              <strong>
                {["Low Tide", "Altitude", "Afterglow", "Still Lake"][i]}
              </strong>
              <br />
              <small>{["Osa", "Nico Rae", "Cleo", "Alba"][i]}</small>
            </div>
            <button
              aria-label={active === i ? "Pause" : "Play"}
              onClick={() => play(active === i ? -1 : i)}
            >
              {active === i ? <Pause color="#a6fa95" /> : <Play />}
            </button>
            ⠿
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </section>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-reorder-queue">
        <Example />
      </main>
    </MotionConfig>
  );
}
