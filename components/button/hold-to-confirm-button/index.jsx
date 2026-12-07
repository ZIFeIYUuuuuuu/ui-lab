import React, { useRef, useState, useEffect } from "react";

export function HoldButton({ onConfirm, confirmed }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(null);
  function cancel() {
    clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  }
  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      clearTimeout(timer.current);
    };
  }, []);
  function start() {
    if (confirmed || timer.current !== null) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      cancel();
      onConfirm();
    }, 1100);
  }
  return (
    <button
      type="button"
      className="hold primary"
      disabled={confirmed}
      data-holding={holding}
      onPointerDown={(e) => {
        if (e.button === 0 && e.isPrimary) {
          e.currentTarget.setPointerCapture(e.pointerId);
          start();
        }
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onBlur={cancel}
      onKeyDown={(e) => {
        if (e.code === "Space") {
          e.preventDefault();
          if (!e.repeat) start();
        }
      }}
      onKeyUp={(e) => {
        if (e.code === "Space") {
          e.preventDefault();
          cancel();
        }
      }}
    >
      <span>
        {confirmed ? "✓ 已重置" : holding ? "继续按住…" : "↺　按住重置"}
      </span>
    </button>
  );
}
