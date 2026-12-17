import React from "react";
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const words = ["better", "beautiful", "modern", "fast"],
      slot = $("span");
    let idx = 0;
    function flip() {
      const old = slot.firstChild;
      if (old)
        old.animate(
          [
            { opacity: 1 },
            {
              opacity: 0,
              filter: "blur(12px)",
              transform: "translate(25px,-45px) rotate(8deg)",
            },
          ],
          { duration: 420, fill: "forwards" },
        ).onfinish = () => old.remove();
      const word = document.createElement("b");
      slot.append(word);
      [...words[idx++ % words.length]].forEach((ch, i) => {
        const letter = document.createElement("i");
        letter.textContent = ch;
        word.append(letter);
        if (!reduced)
          letter.animate(
            [
              {
                opacity: 0,
                filter: "blur(9px)",
                transform: "translateY(.55em) rotateX(80deg)",
              },
              { opacity: 1, filter: "blur(0)", transform: "none" },
            ],
            {
              delay: i * 52,
              duration: 540,
              easing: "cubic-bezier(.2,1.48,.4,1)",
              fill: "both",
            },
          );
      });
      slot.style.width = word.offsetWidth + "px";
    }
    flip();
    if (!reduced) {
      const id = setInterval(flip, 2400);
      return () => clearInterval(id);
    }
  }, []);
  return (
    <main ref={ref}>
      <h1>
        Build <span /> <br />
        websites with
        <br />
        Aceternity UI
      </h1>
    </main>
  );
}
