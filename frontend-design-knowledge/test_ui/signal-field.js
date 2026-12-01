// Neighbours carry the signal at different speeds. Narrow paths carry it far
// ahead of the surrounding texture, which fills in behind them.
export function makeSignalField(aspect) {
  const width = Math.max(1, Math.round(96 * Math.min(1, aspect)));
  const height = Math.max(1, Math.round(96 * Math.min(1, 1 / aspect)));
  const count = width * height;
  const cost = new Float32Array(count);
  const data = new Uint8Array(count * 4);
  const jitter = () => Math.random() - 0.5;
  const originX = Math.floor(width * (0.5 + jitter() * 0.07));
  const originY = Math.floor(height * (0.5 + jitter() * 0.09));
  const paths = Array.from({ length: 5 }, () => ({
    slope: jitter() * 1.7, bend: jitter() * height * 0.48,
    frequency: (2 + Math.random() * 4) / width,
  }));

  for (let y = 0; y < height; y++) {
    let sectionEnd = 0;
    let drift = 0;
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const dx = x - originX;
      const onPath = paths.some(({ slope, bend, frequency }) =>
        Math.abs(originY + dx * slope + bend * Math.sin(dx * frequency) - y) < 1.15);
      cost[i] = (onPath ? 0.16 : 1) * (0.6 + Math.random() * 1.7);
      if (x >= sectionEnd) {
        drift = Math.random();
        sectionEnd = x + 3 + Math.floor(Math.random() * 13);
      }
      data[i * 4 + 1] = Math.round(255 * drift);
      data[i * 4 + 2] = onPath ? 255 : 0;
      data[i * 4 + 3] = 255;
    }
  }

  const origin = originY * width + originX;
  const arrival = new Float32Array(count).fill(Infinity);
  arrival[origin] = 0;
  const queue = [origin];
  const queued = new Uint8Array(count);
  function propagate(from, to, distance) {
    const next = arrival[from] + cost[to] * distance;
    if (next >= arrival[to]) return;
    arrival[to] = next;
    if (!queued[to]) {
      queued[to] = 1;
      queue.push(to);
    }
  }
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const i = queue[cursor];
    queued[i] = 0;
    const x = i % width;
    if (x > 0) propagate(i, i - 1, 0.82);
    if (x + 1 < width) propagate(i, i + 1, 0.82);
    if (i >= width) propagate(i, i - width, 1);
    if (i + width < count) propagate(i, i + width, 1);
  }
  const longest = Math.max(...arrival);
  for (let i = 0; i < count; i++) {
    data[i * 4] = Math.round(255 * (0.86 * arrival[i] / longest + 0.035 * data[i * 4 + 1] / 255));
  }
  return { data, width, height };
}

export function makeMessageFragments(clip, field) {
  // One real dialog, clipped into unequal strips. Its controls become active
  // once their complete, readable shapes are present.
  const pieces = [];
  const ns = 'http://www.w3.org/2000/svg';
  for (let y = -0.02; y < 1.02;) {
    const h = Math.min(1.02 - y, 0.018 + Math.random() ** 2 * 0.14);
    const split = 0.16 + Math.random() * 0.68;
    for (const [left, right] of [[-0.02, split], [split, 1.02]]) {
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('y', y);
      rect.setAttribute('height', h + 0.001);
      const anchor = left + Math.random() * (right - left);
      pieces.push({ rect, left, right, anchor, middle: y + h / 2, delay: Math.random() * 0.26 });
    }
    y += h;
  }
  clip.replaceChildren(...pieces.map(piece => piece.rect));
  return (strength, box) => {
    for (const { rect, left, right, anchor, middle, delay } of pieces) {
      const u = (box.left + anchor * box.width) / innerWidth;
      const v = 1 - (box.top + middle * box.height) / innerHeight;
      const x = Math.max(0, Math.min(field.width - 1, Math.floor(u * field.width)));
      const y = Math.max(0, Math.min(field.height - 1, Math.floor(v * field.height)));
      const localArrival = field.data[4 * (y * field.width + x)] / 255;
      const start = Math.min(0.81, 0.22 + 0.45 * localArrival + delay + Math.max(0, middle) * 0.14);
      const fill = Math.min(1, Math.max(0, (strength - start) / 0.19));
      rect.setAttribute('x', anchor - (anchor - left) * fill);
      rect.setAttribute('width', (right - left) * fill);
    }
  };
}
