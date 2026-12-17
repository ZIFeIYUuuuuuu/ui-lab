import React from "react";
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = 0;
    function refresh() {
      $("code").textContent = Array.from({ length: 250 }, () =>
        Math.random().toString(36).slice(2),
      ).join("");
    }
    refresh();
    $("article").onpointermove = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      root.style.setProperty("--x", e.clientX - r.left + "px");
      root.style.setProperty("--y", e.clientY - r.top + "px");
      if (!reduced && e.timeStamp - last > 65) {
        refresh();
        last = e.timeStamp;
      }
    };
  }, []);
  return (
    <main ref={ref}>
      <article>
        <code />
        <b>ev</b>
      </article>
    </main>
  );
}
