const main = document.querySelector("main");

const buttons = [...main.querySelectorAll("button")];
const indicator = main.querySelector("i");
function select(button) {
  for (const item of buttons)
    item.setAttribute("aria-pressed", item === button);
  indicator.style.width = getComputedStyle(button).width;
  indicator.style.transform = "translateX(" + button.offsetLeft + "px)";
}
buttons.forEach((button) => (button.onclick = () => select(button)));
select(buttons[2]);
