import React from "react";
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = root.querySelectorAll("i");
    root.onpointermove = (e) =>
      stars.forEach((i) => {
        const r = i.getBoundingClientRect();
        i.classList.toggle(
          "on",
          Math.hypot(e.clientX - r.x, e.clientY - r.y) < 55,
        );
      });
    root.onpointerleave = () => stars.forEach((i) => i.classList.remove("on"));
  }, []);
  return (
    <main ref={ref}>
      <article>
        <section>
          {Array.from({ length: 216 }, (_, i) => (
            <i key={i} style={{ animationDelay: -Math.random() * 7 + "s" }} />
          ))}
        </section>
        <h2>Next.js 15　↗</h2>
        <p>The React Framework for the Web.</p>
      </article>
    </main>
  );
}
