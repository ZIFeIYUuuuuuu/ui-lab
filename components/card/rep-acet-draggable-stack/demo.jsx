import React from "react";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/5.jpg", import.meta.url).href,
  new URL("./assets/7.jpg", import.meta.url).href,
  new URL("./assets/4.jpg", import.meta.url).href,
];
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let z = 0;
    root.querySelectorAll("figure").forEach(
      (f) =>
        (f.onpointerdown = (e) => {
          f.setPointerCapture(e.pointerId);
          f.style.zIndex = ++z;
          const x = f.offsetLeft,
            y = f.offsetTop,
            r = root.getBoundingClientRect();
          f.onpointermove = (m) => {
            f.style.left =
              Math.min(
                root.clientWidth - f.offsetWidth,
                Math.max(
                  0,
                  x + ((m.clientX - e.clientX) * root.clientWidth) / r.width,
                ),
              ) + "px";
            f.style.top =
              Math.min(
                root.clientHeight - f.offsetHeight,
                Math.max(
                  0,
                  y + ((m.clientY - e.clientY) * root.clientHeight) / r.height,
                ),
              ) + "px";
          };
          f.onlostpointercapture = () => (f.onpointermove = null);
        }),
    );
  }, []);
  return (
    <main ref={ref}>
      <h1>Fieldwork.</h1>
      {photos.map((src, i) => (
        <figure
          key={src}
          style={{
            left: [12, 31, 54, 67, 43][i] + "%",
            top: [18, 38, 12, 34, 28][i] + "%",
            rotate: [-13, 9, 14, -8, -4][i] + "deg",
          }}
        >
          <img src={src} alt="Travel photograph" />
          <figcaption>Plate {i + 1}　/　35 mm</figcaption>
        </figure>
      ))}
    </main>
  );
}
