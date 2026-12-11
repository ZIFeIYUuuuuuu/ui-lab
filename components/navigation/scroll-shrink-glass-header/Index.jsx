import React, { useState, useRef } from "react";
import { motion } from "motion/react";
const pill =
  "rounded-full border border-[#dadce0] bg-white px-3 py-1.5 text-sm aria-pressed:bg-[#e8f0fe]";

export default function ScrollShrinkGlassHeader() {
  const pane = useRef(null),
    [small, setSmall] = useState(false);
  return (
    <main className="relative w-full max-w-lg h-[min(72vh,320px)] rounded-2xl border border-[#dadce0] bg-white overflow-hidden">
      <div
        ref={pane}
        onScroll={(e) => setSmall(e.currentTarget.scrollTop > 20)}
        className="h-full overflow-y-auto"
      >
        <div className="pt-16 px-6 pb-12">
          <h1 className="text-4xl tracking-tight">Forma One</h1>
          <div className="my-5 h-40 rounded-2xl bg-[#e8f0fe] grid place-items-center">
            <div className="size-24 rounded-full border-[20px] border-[#1a73e8]" />
          </div>
          <p>一体成型设计</p>
        </div>
      </div>
      <div className="absolute inset-x-0 top-0 flex justify-center pointer-events-none">
        <motion.nav
          layout
          style={{
            width: small ? "78%" : "100%",
            borderRadius: small ? 30 : 0,
            marginTop: small ? 8 : 0,
          }}
          className="pointer-events-auto flex justify-between items-center px-4 py-2 bg-white/80 backdrop-blur-lg border border-[#dadce0]"
        >
          <strong>Forma</strong>
          <button
            className={pill}
            onClick={() =>
              pane.current.scrollTo({
                top: small ? 0 : 130,
                behavior: "smooth",
              })
            }
          >
            {small ? "回到顶部" : "模拟下滑"} ↓
          </button>
        </motion.nav>
      </div>
    </main>
  );
}
