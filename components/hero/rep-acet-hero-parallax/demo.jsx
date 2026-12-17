import React from "react";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/4.jpg", import.meta.url).href,
  new URL("./assets/5.jpg", import.meta.url).href,
  new URL("./assets/6.jpg", import.meta.url).href,
  new URL("./assets/9.jpg", import.meta.url).href,
];
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 0;
    function draw(x) {
      $("section").style.transform =
        "rotateX(" + 32 * (1 - t) + "deg) rotateZ(" + -14 * (1 - t) + "deg)";
      $("h1").style.opacity = 1 - t;
      root
        .querySelectorAll("div")
        .forEach(
          (el, i) =>
            (el.style.transform =
              "translateX(" + (i === 1 ? -1 : 1) * (x * 12 + t * 14) + "vw)"),
        );
    }
    root.onwheel = (e) => {
      t = Math.max(0, Math.min(1, t + e.deltaY / 500));
      draw(0);
    };
    root.onpointermove = (e) => {
      const r = root.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      root.style.setProperty("--x", x * 100 + "%");
      root.style.setProperty("--y", y * 100 + "%");
      if (!reduced) {
        t = 1 - y;
        draw(x - 0.5);
      }
    };
  }, []);
  return (
    <main ref={ref}>
      <section>
        {[0, 1, 2].map((i) => (
          <div key={i}>
            {photos.map((_, j) => (
              <img
                key={j}
                src={photos[(i * 3 + j) % photos.length]}
                alt="Landscape"
              />
            ))}
          </div>
        ))}
      </section>
      <h1>Earth in motion.</h1>
    </main>
  );
}
