const main = document.querySelector("main");

const stack = main.querySelector("section");
function arrange() {
  const items = [...stack.children].reverse();
  items.forEach((item, n) => item.style.setProperty("--n", n));
  if (items.length > 3) items.at(-1).remove();
}
main.querySelector("button").onclick = () => {
  const toast = document.createElement("aside");
  toast.textContent = "This is a Sonner toast";
  toast.tabIndex = 0;
  stack.append(toast);
  arrange();
  toast.onkeydown = (e) => {
    if (e.key === "Delete") {
      toast.remove();
      arrange();
    }
  };
};
