import React from "react";
const photos = [
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/4.jpg", import.meta.url).href,
  new URL("./assets/9.jpg", import.meta.url).href,
];
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = $("section");
    s.onscroll = () =>
      ($("aside").style.height =
        Math.min(
          $("article").offsetHeight,
          s.scrollTop + s.clientHeight * 0.39,
        ) + "px");
    s.onscroll();
    window.addEventListener("resize", s.onscroll);
    return () => window.removeEventListener("resize", s.onscroll);
  }, []);
  return (
    <main ref={ref}>
      <section>
        <article>
          <aside />
          {photos.map((src, i) => (
            <div key={src}>
              <small>CHAPTER　0{i + 1}</small>
              <h2>{["Above the mist", "By the lake", "Into the night"][i]}</h2>
              <img src={src} alt="Travel diary" />
            </div>
          ))}
        </article>
      </section>
    </main>
  );
}
