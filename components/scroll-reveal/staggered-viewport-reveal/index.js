import "/node_modules/motion/dist/motion.js";
const { animate } = globalThis.Motion;
class Component extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<link rel="stylesheet" href="${new URL("./styles.css", import.meta.url)}"><article><small>EDITIONS / PRINT ARCHIVE</small><div class="row"><h1>几何版画选集</h1><button>重播入场</button></div><div class="scroll" tabindex="0"><figure class="art"><figcaption>Plate 01</figcaption></figure><figure class="art"><figcaption>Plate 02</figcaption></figure><figure class="art"><figcaption>Plate 03</figcaption></figure><figure class="art"><figcaption>Plate 04</figcaption></figure><figure class="art"><figcaption>Plate 05</figcaption></figure><figure class="art"><figcaption>Plate 06</figcaption></figure><figure class="art"><figcaption>Plate 07</figcaption></figure><figure class="art"><figcaption>Plate 08</figcaption></figure><figure class="art"><figcaption>Plate 09</figcaption></figure><figure class="art"><figcaption>Plate 10</figcaption></figure><figure class="art"><figcaption>Plate 11</figcaption></figure><figure class="art"><figcaption>Plate 12</figcaption></figure></div></article>`;
    const reader = root.querySelector(".scroll"),
      cards = [...reader.children];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => cards.indexOf(a.target) - cards.indexOf(b.target))
          .forEach(({ target }, i) => {
            observer.unobserve(target);
            if (!reduced.matches)
              animations.set(
                target,
                animate(
                  target,
                  { opacity: [0, 1], y: [12, 0] },
                  { duration: 0.4, delay: i * 0.065 },
                ),
              );
          });
      },
      { root: reader, threshold: 0.12 },
    );
    function reset() {
      observer.disconnect();
      animations.forEach((a) => a.complete());
      animations.clear();
      cards.forEach((card) => observer.observe(card));
    }
    root.querySelector("button").onclick = () => {
      reader.scrollTop = 0;
      reset();
    };
    reduced.addEventListener("change", reset);
    this.cleanup = () => {
      observer.disconnect();
      reduced.removeEventListener("change", reset);
      animations.forEach((a) => a.stop());
    };
    reset();
  }
  disconnectedCallback() {
    this.cleanup?.();
  }
}
customElements.define("staggered-viewport-reveal", Component);
