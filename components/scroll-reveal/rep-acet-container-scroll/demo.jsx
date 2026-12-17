import React from "react";
const photos = [
  new URL("./assets/4.jpg", import.meta.url).href,
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/5.jpg", import.meta.url).href,
  new URL("./assets/9.jpg", import.meta.url).href,
];
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = $("section");
    s.onscroll = () => {
      const t = s.scrollTop / (s.scrollHeight - s.clientHeight);
      $("article").style.transform =
        "rotateX(" +
        (reduced ? 0 : (1 - t) * 27) +
        "deg) scale(" +
        (0.88 + t * 0.12) +
        ")";
      $("header").style.opacity = 1 - t * 0.8;
    };
    s.onscroll();
  }, []);
  return (
    <main ref={ref}>
      <section>
        <div>
          <header>
            <h2>Unleash the power of</h2>
            <h1>Scroll Animation</h1>
          </header>
          <article>
            <small>●　●　●　　　STUDIO　 /　 COLLECTIONS</small>
            <img src={photos[0]} alt="Alpine lake" />
            <footer>
              {photos.slice(1).map((src) => (
                <img key={src} src={src} alt="Filmstrip" />
              ))}
            </footer>
          </article>
        </div>
        <aside />
      </section>
    </main>
  );
}
