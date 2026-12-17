const demo = document.querySelector("#demo");
function fit() {
  const zoom = Math.min(1, innerWidth / 360, innerHeight / 480);
  demo.style.zoom = zoom;
  demo.style.width = innerWidth / zoom + "px";
}
fit();
addEventListener("resize", fit);
demo.innerHTML = `<div><div class="card"><div class="copy"><span>Pro</span><strong>$299/<br>Month</strong><p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Placeat, rem.</p></div><button>Get it now</button><svg width="320" height="384" viewBox="0 0 320 384" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="160.5" cy="114.5" r="101.5" fill="#262626"></circle><ellipse cx="160.5" cy="265.5" rx="101.5" ry="43.5" fill="#262626"></ellipse></svg></div></div>`;
