import React from "react";
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("button").onclick = () => root.classList.toggle("alt");
  }, []);
  return (
    <main ref={ref}>
      <section>
        <h1>
          Background lights
          <br />
          are cool you know.
        </h1>
        <p>And this, is chemical burn.</p>
        <button>Change lights　↗</button>
      </section>
    </main>
  );
}
