import React from "react";
const photos = [new URL("./assets/4.jpg", import.meta.url).href];
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const area = $("article");
    area.onpointermove = (e) => {
      const r = area.getBoundingClientRect();
      area.style.setProperty(
        "--x",
        Math.max(0, Math.min(100, (100 * (e.clientX - r.left)) / r.width)) +
          "%",
      );
      area.style.setProperty(
        "--y",
        (100 * (e.clientY - r.top)) / r.height + "%",
      );
    };
    area.onpointerdown = (e) => {
      area.setPointerCapture(e.pointerId);
      area.onpointermove(e);
    };
  }, []);
  return (
    <main ref={ref}>
      <article>
        <img src={photos[0]} alt="Lake" />
        <aside>
          <img src={photos[0]} alt="Detail" />
        </aside>
        <i />
      </article>
    </main>
  );
}
