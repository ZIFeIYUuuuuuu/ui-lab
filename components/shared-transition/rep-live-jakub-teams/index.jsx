import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Brush,
  Code2,
  Package,
  Send,
  ChartNoAxesCombined,
  CircleUserRound,
  Wallet,
  Landmark,
} from "lucide-react";
import "./style.css";

const views = [
  {
    name: "Design",
    icon: Brush,
    points: [
      [161, 144],
      [322, 144],
      [483, 144],
    ],
    links: [
      [0, 1],
      [1, 2],
    ],
  },
  {
    name: "Engineering",
    icon: Code2,
    points: [
      [209, 144],
      [435, 144],
      [322, 144],
    ],
    links: [
      [0, 2],
      [2, 1],
    ],
  },
  {
    name: "Product",
    icon: Package,
    points: [
      [322, 76],
      [402.5, 212],
      [241.5, 212],
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 0],
    ],
  },
  {
    name: "Marketing",
    icon: Send,
    points: [
      [137, 144],
      [507, 144],
      [322, 144],
    ],
    links: [
      [0, 2],
      [2, 1],
    ],
  },
  {
    name: "Sales",
    icon: ChartNoAxesCombined,
    points: [
      [73.5, 232],
      [570.5, 232],
      [322, 56],
    ],
    links: [
      [0, 1],
      [2, 1],
      [2, 0],
    ],
  },
];
const symbols = [
  { icon: CircleUserRound, label: "Customer", color: "#ff8e00", tint: "#fff1df" },
  { icon: Wallet, label: "Wallet", color: "#4d9eff", tint: "#e0edff" },
  { icon: Landmark, label: "Bank", color: "#00d16c", tint: "#ddfae9" },
];

export default function TeamPaths({ onChange }) {
  const [current, setCurrent] = useState(0);
  const { points, links } = views[current];
  const reduced = useReducedMotion();
  const travel = reduced ? { duration: 0 } : { type: "spring", stiffness: 175, damping: 23 };
  return (
    <section className="team-paths">
      <div className="team-controls" role="group" aria-label="Team">
        {views.map(({ icon: Icon, name }, index) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={index === current}
            onClick={() => {
              setCurrent(index);
              onChange?.(name);
            }}
          >
            <Icon size={17} />
            <span>{name}</span>
          </button>
        ))}
      </div>
      <svg
        className="team-scene"
        viewBox="0 0 644 288"
        role="img"
        aria-label={views[current].name + " flow"}
      >
        {[
          [0, 1],
          [1, 2],
          [2, 0],
        ].map(([from, to]) => {
          const visible = links.some((pair) => pair.includes(from) && pair.includes(to));
          return (
            <motion.line
              key={from}
              initial={false}
              transition={travel}
              animate={{
                x1: points[from][0],
                y1: points[from][1],
                x2: points[to][0],
                y2: points[to][1],
                opacity: visible ? 1 : 0,
              }}
              stroke="#e6e7e8"
              strokeLinecap="round"
              strokeDasharray="5 9"
              strokeWidth="5"
            />
          );
        })}
        {symbols.map(({ icon: Icon, color, tint, label }, index) => (
          <motion.g
            key={label}
            initial={false}
            animate={{ x: points[index][0], y: points[index][1] }}
            transition={travel}
          >
            <circle r="32" stroke="#ebebeb" strokeWidth="1" fill="#fff" />
            <circle r="27" fill={tint} />
            <circle r="19" fill={color} />
            <Icon x={-12} y={-12} size={24} color="white" strokeWidth={2.2} />
          </motion.g>
        ))}
      </svg>
    </section>
  );
}
