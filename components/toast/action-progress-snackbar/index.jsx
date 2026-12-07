import React, { useLayoutEffect, useRef } from "react";
export function ProgressSnackbar({ message, onUndo, onExpire }) {
  const bar = useRef(null);
  const handlers = useRef({});
  const expire = useRef(onExpire);
  expire.current = onExpire;
  useLayoutEffect(() => {
    const animation = bar.current.animate(
      [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
      { duration: 4000, fill: "forwards" },
    );
    animation.onfinish = () => expire.current();
    let hover = false,
      focus = false;
    function update() {
      if (hover || focus) animation.pause();
      else animation.play();
    }
    handlers.current = {
      hover: (value) => {
        hover = value;
        update();
      },
      focus: (value) => {
        focus = value;
        update();
      },
    };
    if (bar.current.parentElement.matches(":hover"))
      handlers.current.hover(true);
    return () => {
      animation.onfinish = null;
      animation.cancel();
    };
  }, []);
  return (
    <aside
      className="snack"
      onMouseEnter={() => handlers.current.hover(true)}
      onMouseLeave={() => handlers.current.hover(false)}
      onFocus={() => handlers.current.focus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget))
          handlers.current.focus(false);
      }}
    >
      <span role="status">{message}</span>
      <button onClick={onUndo}>撤销</button>
      <i ref={bar} />
    </aside>
  );
}
