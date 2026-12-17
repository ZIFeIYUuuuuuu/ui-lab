import React from "react";
const photos = [
  new URL("./assets/9.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/5.jpg", import.meta.url).href,
];
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = $("section"),
      nav = $("nav");
    let prev = 0;
    s.onscroll = () => {
      nav.classList.toggle("fold", s.scrollTop > prev);
      prev = s.scrollTop;
    };
    nav
      .querySelectorAll("button")
      .forEach(
        (b, i) =>
          (b.onclick = () =>
            i === 3
              ? nav.classList.toggle("fold")
              : s.scrollTo({
                  top: i * s.clientHeight,
                  behavior: reduced ? "instant" : "smooth",
                })),
      );
  }, []);
  return (
    <main ref={ref}>
      <section>
        {["Home", "About", "Contact"].map((s, i) => (
          <article key={s}>
            <img src={photos[i]} alt="" />
            <h1>
              {["Explore further.", "Our field notes.", "Get in touch."][i]}
            </h1>
          </article>
        ))}
      </section>
      <nav>
        {["Home", "About", "Contact"].map((s) => (
          <button key={s}>{s}</button>
        ))}
        <button aria-label="Toggle menu">☰</button>
      </nav>
    </main>
  );
}
