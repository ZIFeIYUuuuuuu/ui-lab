import React, { useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useIsPresent,
} from "motion/react";
import {
  KeyRound,
  Trash2,
  ChevronRight,
  ArrowLeft,
  ShieldCheck,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import "./styles.css";

function View({ page, go, measure }) {
  const ref = useRef(null),
    live = useIsPresent(),
    reduce = useReducedMotion();
  useLayoutEffect(() => {
    if (!live) return;
    const el = ref.current,
      read = () => measure(el.offsetHeight);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    if (el.parentElement.contains(document.activeElement) || page)
      el.querySelector("button").focus({ preventScroll: true });
    return () => observer.disconnect();
  }, [live, page, measure]);
  const warning = page === 2;
  return (
    <motion.div
      ref={ref}
      inert={!live}
      initial={{ opacity: 0, y: reduce ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduce ? 0 : -5 }}
      transition={{ duration: reduce ? 0 : 0.16 }}
    >
      {page === 0 ? (
        <>
          <h2>
            <Wallet size={21} /> Wallet options
          </h2>
          <button onClick={() => go(1)}>
            <KeyRound />
            Secret Phrase
            <ChevronRight />
          </button>
          <button className="danger" onClick={() => go(2)}>
            <Trash2 />
            Remove Wallet
            <ChevronRight />
          </button>
        </>
      ) : (
        <>
          <button className="back" aria-label="Back" onClick={() => go(0)}>
            <ArrowLeft size={18} />
          </button>
          <h2 className={warning ? "danger" : ""}>
            {warning ? <TriangleAlert /> : <ShieldCheck />}
            {warning ? "Remove wallet?" : "Secret Phrase"}
          </h2>
          <p>
            {warning
              ? "Removing this wallet clears access on this device. You’ll need your secret phrase to restore it."
              : "Write your recovery words on paper and store them offline. Never share them, even with wallet support."}
          </p>
          {warning && <strong>Make sure you have a backup.</strong>}
          <button className="confirm" onClick={() => go(0)}>
            {warning ? "Keep Wallet" : "Got it"}
          </button>
        </>
      )}
    </motion.div>
  );
}
export default function FamilyDrawer() {
  const [page, go] = useState(0),
    [height, measure] = useState(null),
    reduce = useReducedMotion();
  return (
    <section
      className="fam"
      onKeyDown={(e) => {
        if (e.key === "Escape") go(0);
      }}
    >
      <motion.article
        initial={false}
        animate={{ height: height ?? "auto" }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: "spring", stiffness: 460, damping: 37 }
        }
      >
        <AnimatePresence initial={false}>
          <View key={page} page={page} go={go} measure={measure} />
        </AnimatePresence>
      </motion.article>
    </section>
  );
}
