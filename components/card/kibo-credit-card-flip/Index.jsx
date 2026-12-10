import React from "react";
import { useState } from "react";
import { motion } from "motion/react";
import { Cpu, Wifi } from "lucide-react";
export default function CreditCardFlip() {
  const [flipped, flip] = useState(false);
  const face =
    "absolute inset-0 rounded-2xl p-5 text-left shadow-lg [backface-visibility:hidden]";
  return (
    <button
      aria-label="翻转银行卡"
      aria-pressed={flipped}
      className="h-44 w-[min(290px,88vw)] [perspective:900px]"
      onClick={() => flip(!flipped)}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.55 }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        <div
          className={
            face +
            " bg-linear-to-br from-blue-50 via-blue-200 to-blue-400 text-blue-950"
          }
        >
          <header className="flex justify-between font-semibold">
            Atlas Bank
            <Wifi size={18} />
          </header>
          <Cpu className="my-4 rounded-md bg-white/50 p-1" size={32} />
          <p className="font-mono tracking-wider">•••• •••• •••• 4082</p>
          <footer className="mt-3 flex justify-between text-xs">
            J. CHEN <span>08 / 30</span>
          </footer>
        </div>
        <div
          className={
            face +
            " bg-linear-to-br from-slate-100 to-blue-200 [transform:rotateY(180deg)]"
          }
        >
          <div className="-mx-5 mt-2 h-9 bg-blue-950" />
          <p className="mt-5 rounded bg-white px-3 py-2 text-right font-mono">
            CVV　286
          </p>
        </div>
      </motion.div>
    </button>
  );
}
