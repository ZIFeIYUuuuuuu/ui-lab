const demo = document.querySelector("#demo");
function fit() {
  const zoom = Math.min(1, innerWidth / 380, innerHeight / 500);
  demo.style.zoom = zoom;
  demo.style.width = innerWidth / zoom + "px";
}
fit();
addEventListener("resize", fit);
function deal() {
  for (let i = 0; i < 8; i++) {
    const card = document.createElement("div");
    card.draggable = false;
    card.style.backgroundImage = "url(./assets/" + i + ".jpg)";
    demo.append(card);
    card.onpointerdown = (e) => {
      if (!e.isPrimary || e.button) return;
      const start = e.clientX,
        zoom = card.getBoundingClientRect().width / 288;
      card.setPointerCapture(e.pointerId);
      card.style.transition = "none";
      let x = 0;
      card.onpointermove = (move) => {
        if (move.pointerId !== e.pointerId) return;
        x = (move.clientX - start) / zoom;
        card.style.transform =
          "translateX(" +
          x +
          "px) rotate(" +
          Math.max(-18, Math.min(18, x * 0.12)) +
          "deg)";
        card.style.opacity = Math.max(0, 1 - Math.abs(x) / 150);
      };
      card.onlostpointercapture = (up) => {
        card.onpointermove = null;
        card.onlostpointercapture = null;
        if (Math.abs(x) > 50 && up.buttons === 0) {
          card.remove();
          if (!demo.childElementCount) deal();
        } else {
          card.style.transition = "";
          card.style.transform = "";
          card.style.opacity = "";
        }
      };
    };
  }
}
deal();
