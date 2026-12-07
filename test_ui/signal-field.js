// Tile the viewport once per round. Each rectangle carries a piece of the live
// scene. Sorting changes its arrival time, never the picture inside the block.
export function makeSignalField(aspect) {
  const baseWidth = Math.max(1, Math.round(144 * Math.min(1, aspect)));
  const baseHeight = Math.max(1, Math.round(144 * Math.min(1, 1 / aspect)));
  const width = baseWidth * 2;
  const height = baseHeight * 2;
  const data = new Uint8Array(width * height * 4);
  const blocks = [];

  const blockCount = Math.min(baseWidth * baseHeight, 760 + Math.floor(Math.random() * 121));

  function split(x, y, w, h, count) {
    if (count === 1) {
      // Work in half-texels so even the thinnest original block can split.
      const horizontal = w >= h;
      const stripWidth = horizontal ? 2 * w : w;
      const stripHeight = horizontal ? h : 2 * h;
      for (let strip = 0; strip < 2; strip++) {
        blocks.push({
          x: 2 * x + (horizontal ? 0 : strip * w),
          y: 2 * y + (horizontal ? strip * h : 0),
          w: stripWidth, h: stripHeight, order: Math.random(),
        });
      }
      return;
    }
    const vertical = w > 1 && (h === 1 || w / h > 0.65 + Math.random() * 2.5);
    const size = vertical ? w : h;
    const cut = Math.min(size - 1, Math.max(1, Math.round(size * (0.23 + Math.random() * 0.54))));
    // Divide the block budget in proportion to area. Each child needs at
    // least one texel per block even on an unusually narrow viewport.
    const firstArea = cut * (vertical ? h : w);
    const secondArea = w * h - firstArea;
    const share = Math.round(count * cut / size);
    const first = Math.max(1, count - secondArea, Math.min(share, firstArea, count - 1));
    if (vertical) {
      split(x, y, cut, h, first);
      split(x + cut, y, w - cut, h, count - first);
    } else {
      split(x, y, w, cut, first);
      split(x, y + cut, w, h - cut, count - first);
    }
  }
  split(0, 0, baseWidth, baseHeight, blockCount);
  blocks.sort((a, b) => a.order - b.order);
  let filled = 0;
  for (const { x, y, w, h } of blocks) {
    const arrival = Math.floor(250 * filled / (width * height));
    const drift = Math.floor(Math.random() * 256);
    const beat = Math.floor(Math.random() * 256);
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        const index = 4 * (row * width + col);
        data[index] = arrival;
        data[index + 1] = drift;
        data[index + 2] = beat;
        data[index + 3] = 255;
      }
    }
    filled += w * h;
  }
  return { data, width, height, blockCount: blocks.length };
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
