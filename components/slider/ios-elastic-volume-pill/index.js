export function mount(root) {
  root.classList.add("ios-controls");
  for (const [index, label] of ["亮度", "音量"].entries()) {
    const figure = document.createElement("figure");
    figure.innerHTML =
      '<div tabindex="0" role="slider" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100"><i></i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></svg></div><figcaption>' +
      label +
      "<output></output></figcaption>";
    root.append(figure);
    const pill = figure.firstChild,
      svg = pill.lastChild;
    pill.setAttribute("aria-label", label);
    let value = index ? 42 : 72,
      drag = null,
      rebound;
    function set(raw) {
      value = Math.round(Math.max(0, Math.min(100, raw)));
      figure.querySelector("output").value = value + "%";
      pill.setAttribute("aria-valuenow", value);
      pill.firstChild.style.height = value + "%";
      svg.innerHTML = index
        ? '<path fill="currentColor" d="M3 10h4l5-5v14l-5-5H3z"/>' +
          (value
            ? '<path d="M15 9q3 3 0 6"/>'
            : '<path d="m16 10 4 4m0-4-4 4"/>') +
          (value > 55 ? '<path d="M18 6q6 6 0 12"/>' : "")
        : '<circle cx="12" cy="12" r="' +
          (3 + value * 0.018) +
          '" fill="currentColor"/>' +
          Array.from(
            { length: 8 },
            (_, i) =>
              '<path transform="rotate(' + i * 45 + ' 12 12)" d="M12 2v2"/>',
          ).join("");
    }
    set(value);
    pill.onpointerdown = (e) => {
      if (drag || e.button !== 0) return;
      rebound?.cancel();
      drag = { id: e.pointerId, y: e.clientY, value };
      pill.setPointerCapture(e.pointerId);
    };
    pill.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      const raw = drag.value + ((drag.y - e.clientY) * 100) / pill.offsetHeight;
      set(raw);
      const stretch = 0.19 * (1 - Math.exp(-Math.abs(raw - value) / 43));
      pill.style.transformOrigin = raw > 100 ? "bottom" : "top";
      pill.style.transform =
        "scale(" + (1 - stretch * 0.48) + "," + (1 + stretch) + ")";
    };
    pill.onlostpointercapture = () => {
      drag = null;
      const from = pill.style.transform;
      pill.style.transform = "";
      if (from && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        rebound = pill.animate(
          [
            { transform: from },
            { transform: "scale(1.008,.985)", offset: 0.54 },
            { transform: "none" },
          ],
          { duration: 330, easing: "ease-out" },
        );
    };
    pill.onkeydown = (e) => {
      const change = {
        ArrowUp: 5,
        ArrowRight: 5,
        ArrowDown: -5,
        ArrowLeft: -5,
        Home: -100,
        End: 100,
      }[e.key];
      if (change) {
        e.preventDefault();
        set(value + change);
      }
    };
  }
}
