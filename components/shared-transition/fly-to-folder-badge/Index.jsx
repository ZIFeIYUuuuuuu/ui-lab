import React, { useState } from "react";
import { motion } from "motion/react";
import { Folder, Plus } from "lucide-react";

export default function FlyToFolderBadge() {
  const [count, setCount] = useState(0);
  const [flights, setFlights] = useState([]);
  const sequence = React.useRef(0);
  function launch() {
    const id = ++sequence.current;
    setFlights((ids) => [...ids, id]);
  }
  return (
    <div className="relative flex w-72 max-w-full items-center justify-between">
      <button
        onClick={launch}
        className="flex items-center gap-2 rounded-full bg-[#1a73e8] px-4 py-3 text-white"
      >
        <Plus size={16} />
        存入收藏夹
      </button>
      <div className="relative rounded-xl border border-[#dadce0] bg-white p-3 text-[#1a73e8]">
        <Folder size={24} />
        <motion.span
          key={count}
          initial={{ scale: count ? 1.5 : 1 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring" }}
          className="absolute -right-2 -top-2 min-w-5 rounded-full bg-[#d3e3fd] text-center text-xs leading-5 text-[#041e49]"
        >
          {count}
        </motion.span>
      </div>
      {flights.map((id) => (
        <motion.i
          key={id}
          className="pointer-events-none absolute size-2 rounded-full bg-[#1a73e8]"
          initial={{ left: "40%", y: 0 }}
          animate={{ left: "90%", y: [0, -24, -32, -24, 0] }}
          transition={{ duration: 0.55, ease: "linear" }}
          onAnimationComplete={() => {
            setFlights((ids) => ids.filter((n) => n !== id));
            setCount((n) => n + 1);
          }}
        />
      ))}
    </div>
  );
}
