const main = document.querySelector("main");

const section = main.querySelector("section");
const [back, next] = main.querySelectorAll("button");
let step = 0;
function move(direction) {
  step += direction;
  back.disabled = step === 0;
  next.disabled = step === 2;
  const old = section.lastElementChild;
  const page = document.createElement("div");
  const bars = [
    [256, 192, 128, 224, 288],
    [256, 192, 288],
    [256, 192, 288, 502],
  ][step];
  page.innerHTML =
    "<h2>This is step " +
    ["one", "two", "three"][step] +
    "</h2><p>Usually in this step we would explain why this thing exists and what it does. Also, we would show a button to go to the next step.</p>" +
    bars.map((w) => '<i style="width:' + w + 'px"></i>').join("");
  if (old) old.style.cssText = "position:absolute;inset:0 0 auto";
  section.append(page);
  section.style.height = getComputedStyle(page).height;
  if (!old) return;
  const timing = {
    duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 550,
    easing: "cubic-bezier(.28,.8,.25,1)",
  };
  const distance = direction * main.querySelector("article").offsetWidth;
  old.animate(
    [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateX(" + -distance + "px)" },
    ],
    timing,
  ).onfinish = () => old.remove();
  page.animate(
    [
      { opacity: 0, transform: "translateX(" + distance + "px)" },
      { opacity: 1, transform: "none" },
    ],
    timing,
  );
}
back.onclick = () => move(-1);
next.onclick = () => move(1);
move(0);
new ResizeObserver(
  () =>
    (section.style.height = getComputedStyle(section.lastElementChild).height),
).observe(main);
