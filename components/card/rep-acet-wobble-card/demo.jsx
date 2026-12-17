import React from "react";
const photos = [new URL("./assets/2.jpg", import.meta.url).href];
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = $("canvas");
    c.width = 850;
    c.height = 550;
    const ctx = c.getContext("2d"),
      noise = ctx.createImageData(c.width, c.height);
    for (let i = 0; i < noise.data.length; i += 4) {
      noise.data.fill(Math.random() * 255, i, i + 3);
      noise.data[i + 3] = 255;
    }
    ctx.putImageData(noise, 0, 0);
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
        <canvas />
        <section>
          <small>FIELD NOTES　/　07</small>
          <h2>
            Out beyond
            <br />
            the ordinary.
          </h2>
          <img src={photos[0]} alt="Wilderness" />
        </section>
      </article>
    </main>
  );
}
