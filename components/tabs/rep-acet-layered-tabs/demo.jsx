import React from "react";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/8.jpg", import.meta.url).href,
  new URL("./assets/4.jpg", import.meta.url).href,
  new URL("./assets/7.jpg", import.meta.url).href,
];
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = [...root.querySelectorAll("article")],
      buttons = [...root.querySelectorAll("button")];
    function select(i) {
      cards.unshift(
        ...cards.splice(cards.indexOf(root.querySelectorAll("article")[i]), 1),
      );
      buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
      cards.forEach((c, j) => {
        c.style.zIndex = 4 - j;
        c.style.transform =
          "translateY(" + j * 8 + "%) scale(" + (1 - j * 0.065) + ")";
        c.style.filter = "brightness(" + (1 - j * 0.19) + ")";
      });
      if (!reduced)
        cards[0].animate(
          [
            { translate: "0 0" },
            { translate: "0 -8%", transform: "rotateX(-14deg)" },
            { translate: "0 0" },
          ],
          { duration: 550 },
        );
    }
    buttons.forEach((b, i) => (b.onclick = () => select(i)));
    select(0);
  }, []);
  return (
    <main ref={ref}>
      <section>
        <nav>
          {["Alpine", "Water", "Forest", "Desert"].map((s) => (
            <button key={s}>{s}</button>
          ))}
        </nav>
        {photos.map((src, i) => (
          <article key={src}>
            <img src={src} alt="Landscape" />
            <h2>{["Alpine", "Water", "Forest", "Desert"][i]}</h2>
          </article>
        ))}
      </section>
    </main>
  );
}
