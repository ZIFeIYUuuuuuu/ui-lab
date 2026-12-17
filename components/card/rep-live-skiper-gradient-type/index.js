const main = document.querySelector("main");
main.innerHTML =
  "<section><aside>Hover the card to see the gradient</aside><article></article></section>";
const grid = main.querySelector("article");
for (const [background, glyph] of [
  [1, 0],
  [2, 2],
]) {
  const card = document.createElement("button");
  card.innerHTML = `<i></i><figure><img alt="" src="./assets/bg${background}.svg"><img alt="Aa" src="./assets/Aa${glyph}.svg"></figure><p>November 005</p>`;
  grid.append(card);
}
grid.onpointermove = (event) => {
  for (const card of grid.children) {
    const rect = card.getBoundingClientRect();
    card.firstChild.style.left = event.clientX - rect.left + "px";
    card.firstChild.style.top = event.clientY - rect.top + "px";
  }
};
