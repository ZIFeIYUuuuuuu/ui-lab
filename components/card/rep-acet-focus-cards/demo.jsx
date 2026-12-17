import React from "react";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/4.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/7.jpg", import.meta.url).href,
  new URL("./assets/8.jpg", import.meta.url).href,
  new URL("./assets/9.jpg", import.meta.url).href,
];
export default function Demo() {
  const ref = React.useRef(null);
  return (
    <main ref={ref}>
      <section>
        {photos.map((src, i) => (
          <button key={src}>
            <img src={src} alt="" />
            <b>
              {
                [
                  "Summit",
                  "Stillness",
                  "Cloud forest",
                  "Dunes",
                  "Tide",
                  "Nightfall",
                ][i]
              }
            </b>
          </button>
        ))}
      </section>
    </main>
  );
}
