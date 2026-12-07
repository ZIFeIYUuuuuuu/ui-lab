// Edge displacement adapted from Shu Ding's MIT-licensed Liquid Glass shader.
// https://github.com/shuding/liquid-glass/tree/a2d2e847f793430e3409a52927af815a23f4d372
/*! @license MIT · Copyright (c) 2025 Shu Ding · /libraries/shuding-liquid-glass-LICENSE.txt */
const svgNS = "http://www.w3.org/2000/svg";
const nav = document.querySelector(".glass-nav");

function smoothStep(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function capsuleLens(width, height) {
  // The map uses CSS distances, rasterized at display resolution so the thin
  // return of background colour at the lip survives on Retina screens.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * dpr);
  canvas.height = Math.ceil(height * dpr);
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(canvas.width, canvas.height);
  const radius = height / 2;
  const straight = Math.max(0, width / 2 - radius);
  const bevel = height * .22;
  const across = Math.min(width * .42, height * 1.08);
  const along = height * .66;
  const scale = 2 * Math.max(across, along);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const cx = ((x + .5) / canvas.width - .5) * width;
      const cy = ((y + .5) / canvas.height - .5) * height;
      const capX = cx - Math.max(-straight, Math.min(straight, cx));
      const depth = radius - Math.hypot(capX, cy);
      const edge = 1 - smoothStep(depth / bevel);
      // Draw colour from across the lens at its lip; the flat face stays aligned.
      // Including the long axis bends vertical scene boundaries along the top
      // and bottom as well as around the end caps.
      const shiftX = -across * edge * (.72 * cx / (width / 2) + .28 * capX / radius);
      const shiftY = -along * edge * cy / radius;
      const i = (y * canvas.width + x) * 4;
      image.data[i] = 255 * (.5 + shiftX / scale);
      image.data[i + 1] = 255 * (.5 + shiftY / scale);
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

function svgElement(name, attrs) {
  const el = document.createElementNS(svgNS, name);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
}

const svg = svgElement("svg", { width: 0, height: 0, "aria-hidden": "true" });
svg.style.position = "absolute";
const defs = svgElement("defs", {});
svg.append(defs);
document.body.append(svg);
for (const [index, surface] of nav.querySelectorAll(".glass-chip").entries()) {
  const id = "nav-refraction-" + index;
  const filter = svgElement("filter", {
    id, x: "0%", y: "0%", width: "100%", height: "100%", "color-interpolation-filters": "sRGB",
  });
  // Channel order and displacement strengths from the floral demo at
  // https://wxad.design/abc/svg-liquid-glass (#final-liquid-glass-filter).
  const map = svgElement("feImage", { preserveAspectRatio: "none", result: "map" });
  filter.append(map);
  const channels = [
    ["red", 27, "1 0 0 0 0   0 0 0 0 0   0 0 0 0 0"],
    ["blue", 25, "0 0 0 0 0   0 0 0 0 0   0 0 1 0 0"],
    ["green", 23, "0 0 0 0 0   0 1 0 0 0   0 0 0 0 0"],
  ];
  for (const [channel, scale, matrix] of channels) {
    filter.append(
      svgElement("feDisplacementMap", {
        in: "SourceGraphic", in2: "map", scale,
        xChannelSelector: "R", yChannelSelector: "G", result: "bent",
      }),
      svgElement("feColorMatrix", {
        in: "bent", type: "matrix", values: matrix + "   0 0 0 1 0", result: channel,
      }),
    );
  }
  filter.append(
    svgElement("feBlend", { in: "red", in2: "blue", mode: "screen", result: "rb" }),
    svgElement("feBlend", { in: "rb", in2: "green", mode: "screen" }),
  );
  defs.append(filter);
  let lastSize = "";
  function fit() {
    const width = surface.offsetWidth;
    const height = surface.offsetHeight;
    if (!width || !height || lastSize === width + ":" + height) return;
    lastSize = width + ":" + height;
    map.setAttribute("href", capsuleLens(width, height));
  }
  fit();
  new ResizeObserver(fit).observe(surface);
  if (/Chrom(?:e|ium)\//.test(navigator.userAgent)) {
    surface.style.setProperty("--chip-optics", "url(#" + id + ")");
    surface.dataset.refractive = "";
  }
}
