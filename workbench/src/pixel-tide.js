// Cells stay registered to the same grid as the light paper. Only density and light travel.
export function pixelTide(canvas) {
  const ctx = canvas.getContext("2d");
  let width, height, last = -Infinity;
  let columns = [];
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    columns = Array.from({length: Math.ceil(width / 8)}, (_, i) => {
      const x = i * 8;
      return { x, phase: x / Math.max(1, width) * 7, seed: Math.sin(i * 31.47) * 934.7 };
    });
    last = -Infinity;
  }
  resize();
  return function draw(ms) {
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) resize();
    if (ms - last < 41 && ms >= last) return;
    last = ms;
    ctx.clearRect(0, 0, width, height);
    const t = ms / 3700;
    ctx.fillStyle = "#373735";
    for (const { x, phase, seed } of columns) {
      for (const band of [0, 1]) {
        const p = phase + band * 3.7;
        const center = height * (band ? .83 : .12)
          + Math.sin(p + t * .43) * height * .055
          + Math.cos(p * 1.8 - t * .32) * height * .027;
        const spread = 17 + 13 * (1 + Math.sin(p * 1.3 - t * .53));
        const first = Math.max(0, Math.floor((center - spread) / 8));
        const end = Math.min(height / 8, (center + spread) / 8);
        for (let j = first; j < end; j++) {
          const y = j * 8;
          const ridge = 1 - Math.abs(y - center) / spread;
          const grain = Math.sin(seed + j * 68.3) * .5 + .5;
          const light = .6 + .4 * Math.sin(p * 2 - j * .47 + t);
          ctx.globalAlpha = Math.max(0, ridge * grain * light - .08) * .34;
          if (ctx.globalAlpha > .016) ctx.fillRect(x, y, 3.5, 3.5);
        }
      }
    }
    ctx.globalAlpha = 1;
  };
}
