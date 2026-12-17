import React from "react";
const photos = [new URL("./assets/9.jpg", import.meta.url).href];
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.onpointermove = (e) => {
      const r = root.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      root.style.setProperty("--x", x * 100 + "%");
      root.style.setProperty("--y", y * 100 + "%");
      if (!reduced)
        $("article").style.transform =
          "perspective(850px) rotateY(" +
          (x - 0.5) * 32 +
          "deg) rotateX(" +
          (0.5 - y) * 32 +
          "deg)";
    };
    root.onpointerleave = () => {
      $("article").style.transform = "";
      root.style.removeProperty("--x");
      root.style.removeProperty("--y");
    };
  }, []);
  return (
    <main ref={ref}>
      <article>
        <section>
          <img src={photos[0]} alt="Stars above the mountains" />
          <footer>
            After dark <small>№ 09</small>
          </footer>
        </section>
      </article>
    </main>
  );
}
