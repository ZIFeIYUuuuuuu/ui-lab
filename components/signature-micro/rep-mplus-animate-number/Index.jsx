import React, { useState, useEffect } from "react";
import {
  motion,
  MotionConfig,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { Minus, Plus } from "lucide-react";
import "./style.css";

function Digit({ value, reduce }) {
  const pos = useSpring(value, { stiffness: 140, damping: 19 });
  useEffect(() => {
    const x = pos.get();
    const target = x + ((value - x + 10005) % 10) - 5;
    reduce ? pos.jump(value) : pos.set(target);
  }, [value, reduce, pos]);
  return (
    <motion.div layout>
      {Array.from({ length: 10 }, (_, i) => (
        <Glyph pos={pos} i={i} key={i} />
      ))}
    </motion.div>
  );
}
function Glyph({ i, pos }) {
  const y = useTransform(pos, (x) => (((i - x + 10005) % 10) - 5) * 100 + "%");
  return <motion.i style={{ y }}>{i}</motion.i>;
}
function Example() {
  const reduce = useReducedMotion();
  const [value, set] = useState(1299),
    [currency, change] = useState(0);
  const amount = (value * [1, 0.92, 7.2][currency]).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return (
    <>
      <small>ACCOUNT BALANCE</small>
      <motion.div layout className="amount" aria-label={amount}>
        <motion.button layout onClick={() => change((currency + 1) % 3)}>
          {["$", "€", "¥"][currency]}
        </motion.button>
        {[...amount].map((v, i) =>
          /\d/.test(v) ? (
            <Digit key={amount.length - i} value={+v} reduce={reduce} />
          ) : (
            <motion.span layout key={v}>
              {v}
            </motion.span>
          ),
        )}
      </motion.div>
      <div className="row">
        <button
          aria-label="Subtract"
          onClick={() => set(Math.max(0, value - 173.25))}
        >
          <Minus />
        </button>
        <button onClick={() => change((currency + 1) % 3)}>
          {["USD", "EUR", "CNY"][currency]} ▾
        </button>
        <button
          aria-label="Add"
          onClick={() => set(Math.min(9999, value + 173.25))}
        >
          <Plus />
        </button>
      </div>
    </>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-animate-number">
        <Example />
      </main>
    </MotionConfig>
  );
}
