const demo = document.querySelector("#demo");
function fit() {
  const zoom = Math.min(1, innerWidth / 510, innerHeight / 384);
  demo.style.zoom = zoom;
  demo.style.width = innerWidth / zoom + "px";
}
fit();
addEventListener("resize", fit);
const chevron = `<svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><polyline points="6 9 12 15 18 9"></polyline></svg>`,
  arrow = `<svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
const symbols = [
  '<svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
  '<svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>',
  '<svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>',
];
const groups = ["Startup", "Scaleup", "Enterprise"];
const links = [
  ["Bookkeeping", "Invoicing"],
  ["Live Coaching", "Reviews", "Tax/VAT"],
  ["White glove", "SOX Compliance", "Staffing", "More"],
];
const panels = [
  "<section>" +
    groups
      .map(
        (g, j) =>
          "<div><h3>" +
          g +
          "</h3>" +
          links[j].map((l) => '<a href="#">' + l + "</a>").join("") +
          "</div>",
      )
      .join("") +
    "</section><button>View more" +
    arrow +
    "</button>",
  '<div class="pricing">' +
    groups.map((g, j) => '<a href="#">' + symbols[j] + g + "</a>").join("") +
    "</div>",
  '<div class="blog">' +
    [4, 5]
      .map(
        (n) =>
          '<a href="#"><img src="./assets/' +
          n +
          '.png" alt=""><h4>Lorem ipsum dolor</h4><p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Amet illo quidem eos.</p></a>',
      )
      .join("") +
    "</div>",
];
demo.innerHTML =
  "<nav>" +
  ["Products", "Pricing", "Blog"]
    .map(
      (t) =>
        '<button aria-expanded="false"><span>' +
        t +
        "</span>" +
        chevron +
        "</button>",
    )
    .join("") +
  "<aside inert><i></i><article></article></aside></nav>";
const nav = demo.firstChild,
  buttons = [...nav.querySelectorAll("button")],
  panel = nav.lastChild,
  tip = panel.firstChild,
  body = panel.lastChild;
let current = -1;
function show(index) {
  if (current === index) return;
  const old = current;
  current = index;
  buttons.forEach((b, j) => b.setAttribute("aria-expanded", j === index));
  panel.classList.toggle("open", index >= 0);
  panel.inert = index < 0;
  if (index < 0) return;
  const b = buttons[index],
    rect = b.getBoundingClientRect();
  tip.style.left =
    (rect.left + rect.width / 2 - nav.getBoundingClientRect().left) /
      parseFloat(demo.style.zoom) +
    "px";
  body.innerHTML = "<div>" + panels[index] + "</div>";
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    body.firstChild.animate(
      [
        {
          opacity: 0,
          transform:
            "translateX(" +
            (old < 0 ? 0 : Math.sign(index - old) * 100) +
            "px)",
        },
        { opacity: 1, transform: "none" },
      ],
      { duration: 250, easing: "ease-in-out" },
    );
}
buttons.forEach((b, j) => {
  b.onmouseenter = b.onclick = b.onfocus = () => show(j);
});
nav.onmouseleave = () => show(-1);
nav.onfocusout = (e) => {
  if (!nav.contains(e.relatedTarget)) show(-1);
};
nav.onkeydown = (e) => {
  if (e.key === "Escape") show(-1);
};
