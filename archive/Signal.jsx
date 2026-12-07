import React, { useEffect, useRef } from "react";
import { makeSignalField } from "../test_ui/signal-field.js";
import etchingUrl from "../test_ui/assets/landingpage-pattern.png";

const width = 650;
const height = 210;
let openingSeen = false;

function solid(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2)
    ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function drawPlate(ctx, etching, paper) {
  ctx.clearRect(0, 0, width, height);
  const ink = "#12130e";
  const olive = "#53532a";
  const metal = "#969339";
  ctx.save();
  // Coordinates on the exposed machine deck. Its two axes recede at different
  // angles, so the gaps between the separated sections show its actual depth.
  ctx.transform(1, -0.12, -0.78, 0.79, 144, 73);

  function panel(x, y, w, h, notch) {
    const deck = (dy) => [
      x + notch,
      y + dy,
      x + w,
      y + dy,
      x + w,
      y + h - notch + dy,
      x + w - notch,
      y + h + dy,
      x,
      y + h + dy,
      x,
      y + notch + dy,
    ];
    solid(ctx, olive, deck(13));
    solid(ctx, ink, deck(0));
    ctx.fillStyle = metal;
    ctx.fillRect(x + 3, y + h + 1, w - notch - 6, 2);
    ctx.fillStyle = ink;
    for (let k = x + 7; k < x + w - notch; k += 9) {
      ctx.fillRect(k, y + h + 5, 4, 7);
    }
  }

  // Broken outer rails and their exposed contacts.
  panel(-22, 35, 32, 82, 7);
  ctx.fillStyle = metal;
  for (let k = 0; k < 12; k++) ctx.fillRect(-14, 47 + k * 5, 18, 2);
  panel(22, 5, 191, 136, 14);
  panel(232, -2, 162, 138, 12);
  panel(412, -10, 82, 125, 14);

  // An impeller on the first face supplies a single large focal shape.
  ctx.save();
  ctx.translate(110, 72);
  ctx.scale(1.26, 1);
  function disk(radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  disk(58, olive);
  disk(55, paper);
  disk(51, ink);
  for (let blade = 0; blade < 13; blade++) {
    ctx.rotate((Math.PI * 2) / 13);
    ctx.fillStyle = metal;
    ctx.beginPath();
    ctx.moveTo(15, -5);
    ctx.quadraticCurveTo(33, -15, 46, -18);
    ctx.quadraticCurveTo(44, -2, 40, 4);
    ctx.quadraticCurveTo(29, -1, 17, 7);
    ctx.closePath();
    ctx.fill();
  }
  disk(19, ink);
  disk(15, paper);
  disk(11, ink);
  solid(ctx, metal, [-5, -5, 4, -6, 7, 1, 2, 6, -5, 5, -7, 0]);
  ctx.restore();

  // Folded cooling fins: broad dark recess, narrow printed lip, stepped foot.
  for (let i = 0; i < 19; i++) {
    const x = 239 + 8 * i;
    const y = i < 4 ? 13 + (4 - i) * 2 : 13;
    solid(ctx, olive, [x, y + 5, x + 5, y, x + 5, 107, x, 114]);
    ctx.fillStyle = i % 4 === 0 ? paper : metal;
    ctx.fillRect(x + 4, y, 1.5, 105 - y);
    ctx.fillRect(x, 120, 4, 2);
  }

  // The open connector bank trails off into a few separated terminals.
  ctx.fillStyle = olive;
  ctx.fillRect(422, 2, 62, 77);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = paper;
    ctx.fillRect(427, 9 + i * 10, 49, 2);
    ctx.fillStyle = ink;
    ctx.fillRect(432 + (i % 3) * 7, 12 + i * 10, 43 - (i % 3) * 7, 4);
  }
  for (let i = 0; i < 5; i++) {
    const x = 421 + i * 11;
    ctx.fillStyle = metal;
    ctx.fillRect(x, 91, 7, 12);
    solid(ctx, ink, [x, 121, x + 4, 121, x + 4, 145 - i * 3, x, 148 - i * 3]);
  }
  if (etching) {
    // Reuse the dot-screen and registration marks of the opening's texture.
    // Screen preserves the black drawing underneath the original black plate.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.52;
    ctx.drawImage(etching, 0, 505, 713, 154, 35, 120, 164, 12);
    ctx.drawImage(etching, 0, 505, 713, 154, 243, 1, 136, 9);
    ctx.restore();
  }
  ctx.fillStyle = metal;
  for (const [x, y] of [
    [39, 20],
    [193, 20],
    [37, 111],
    [192, 110],
    [420, 0],
    [480, 90],
  ]) {
    ctx.fillRect(x, y, 5, 4);
  }
  // Two detached copper traces follow the outside of the cut.
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(245, -10);
  ctx.lineTo(249, -14);
  ctx.lineTo(373, -14);
  ctx.lineTo(378, -19);
  ctx.lineTo(452, -19);
  ctx.moveTo(34, 161);
  ctx.lineTo(144, 161);
  ctx.lineTo(151, 155);
  ctx.lineTo(212, 155);
  ctx.stroke();
  ctx.restore();
}

export function Signal({ channel }) {
  const canvasRef = useRef(null);
  const jog = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const plate = document.createElement("canvas");
    plate.width = width;
    plate.height = height;
    const pen = plate.getContext("2d");
    const colors = getComputedStyle(canvas);
    const paper =
      colors.getPropertyValue("--signal-paper").trim() ||
      colors.getPropertyValue("--lime").trim() ||
      "#eff637";
    drawPlate(pen, null, paper);

    const field = makeSignalField(width / height);
    const mask = document.createElement("canvas");
    mask.width = field.width;
    mask.height = field.height;
    const brush = mask.getContext("2d");
    const pixels = brush.createImageData(mask.width, mask.height);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    const intro = !openingSeen;
    openingSeen = true;
    let frame,
      burst = -Infinity,
      seam = 22;

    function paint(now) {
      cancelAnimationFrame(frame);
      const progress =
        !intro || reduced.matches ? 1 : Math.min(1, (now - start) / 3000);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(plate, 0, 0);
      const age = now - burst;
      if (!reduced.matches && age < 170) {
        const drift = age < 55 ? 10 : age < 105 ? -4 : 2;
        ctx.clearRect(0, seam, width, 7);
        ctx.drawImage(plate, 0, seam, width, 7, drift, seam, width, 7);
      }
      if (progress < 1) {
        const threshold =
          255 * (progress + 0.019 * Math.sin(progress * Math.PI * 9));
        for (let i = 3; i < pixels.data.length; i += 4)
          pixels.data[i] = field.data[i - 3] <= threshold ? 255 : 0;
        brush.putImageData(pixels, 0, 0);
        ctx.globalCompositeOperation = "destination-in";
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(mask, 0, 0, width, height);
        ctx.globalCompositeOperation = "source-over";
      }
      if (!document.hidden && !reduced.matches && (progress < 1 || age < 170))
        frame = requestAnimationFrame(paint);
    }

    const refresh = () => paint(performance.now());
    const image = new Image();
    image.onload = () => {
      drawPlate(pen, image, paper);
      refresh();
    };
    image.src = etchingUrl;
    jog.current = () => {
      burst = performance.now();
      seam = 32 + ((seam + 37) % 124);
      refresh();
    };
    document.addEventListener("visibilitychange", refresh);
    reduced.addEventListener("change", refresh);
    refresh();
    return () => {
      image.onload = null;
      jog.current = null;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", refresh);
    };
  }, []);
  useEffect(() => {
    jog.current?.();
  }, [channel]);
  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      aria-hidden="true"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "contain",
      }}
    />
  );
}
