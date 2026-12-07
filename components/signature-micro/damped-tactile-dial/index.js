(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const palette = document.querySelector("select");
  const plate = document.createElement("canvas");
  let plateTheme;
  function surface(ctx, w, h) {
    if (
      plate.width !== w ||
      plate.height !== h ||
      plateTheme !== palette.value
    ) {
      plate.width = w;
      plate.height = h;
      plateTheme = palette.value;
      paintSurface(plate.getContext("2d"), w, h);
    }
    ctx.drawImage(plate, 0, 0);
  }
  function paintSurface(ctx, w, h) {
    const light = palette.value === "light";
    ctx.fillStyle = light ? "#bfc0c3" : "#111215";
    ctx.fillRect(0, 0, w, h);
    if (palette.value === "plain") return;
    const glow = ctx.createRadialGradient(
      w * 0.48,
      h * 0.35,
      0,
      w * 0.48,
      h * 0.35,
      w * 0.65,
    );
    glow.addColorStop(0, light ? "#e8e8ea" : "#222327");
    glow.addColorStop(1, light ? "#c5c6ca" : "#101114");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    const step = 14 * MAX_DPR;
    ctx.fillStyle = light ? "#00000012" : "#ffffff12";
    for (let x = 0; x < w; x += step) {
      if (light) ctx.fillRect(x, 0, 1, h);
      else
        for (let y = 0; y < h; y += step) ctx.fillRect(x, y, MAX_DPR, MAX_DPR);
    }
    if (light) for (let y = 0; y < h; y += step) ctx.fillRect(0, y, w, 1);
  }
  const MAX_DPR = Math.min(window.devicePixelRatio || 1, 2);
  const TWO_PI = Math.PI * 2;
  const SANS_FONT =
    "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif";
  const MONO_FONT =
    "'JetBrains Mono', 'SF Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // C2 continuous quintic smootherstep & exact derivative
  function smootherstep(t) {
    t = clamp(t, 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  // Frame-rate-independent exponential damping
  function dampFactor(k, dt) {
    return 1 - Math.exp(-k * Math.min(dt, 0.05));
  }

  function drawTrackedText(ctx, text, cx, cy, trackingPx) {
    if (!text.length) return;
    const widths = [];
    let total = 0;
    for (let i = 0; i < text.length; i++) {
      const w = ctx.measureText(text[i]).width;
      widths.push(w);
      total += w + (i < text.length - 1 ? trackingPx : 0);
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    let x = cx - total * 0.5;
    for (let i = 0; i < text.length; i++) {
      ctx.fillText(text[i], x, cy);
      x += widths[i] + trackingPx;
    }
  }

  /* ======================================================================
         Shared WebGL2 Compilation & Texture Helpers (#version 300 es)
         ====================================================================== */
  const FULLSCREEN_VS = `#version 300 es
        const vec2 POS[3] = vec2[3](
          vec2(-1.0, -1.0),
          vec2( 3.0, -1.0),
          vec2(-1.0,  3.0)
        );
        out vec2 v_uv;
        void main() {
          vec2 p = POS[gl_VertexID];
          v_uv = p * 0.5 + 0.5;
          gl_Position = vec4(p, 0.0, 1.0);
        }
      `;

  function createShader(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error("WebGL2 Shader Compile Error:", gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = createShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error("WebGL2 Program Link Error:", gl.getProgramInfoLog(p));
      gl.deleteProgram(p);
      return null;
    }
    return p;
  }

  function createCell2() {
    const cell = document.getElementById("cell-2");
    const canvas = document.getElementById("canvas-2");
    const ctx = canvas.getContext("2d", { alpha: false });

    let width = 2,
      height = 2;
    let dragging = false;
    let pointerActive = false;
    let manualVal = 0.24;
    let curVal = 0.24;
    let interactBlend = 0;

    function resize(targetW, targetH) {
      const rect = cell.getBoundingClientRect();
      width = Math.max(2, Math.round(targetW || rect.width * MAX_DPR));
      height = Math.max(2, Math.round(targetH || rect.height * MAX_DPR));
      canvas.width = width;
      canvas.height = height;
    }

    new ResizeObserver(() => {
      resize();
    }).observe(cell);
    resize();

    function updateFromPointer(e) {
      const rect = cell.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let deg = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
      if (deg < 0) deg += 360;
      // Arc runs from 135° to 405° (clockwise across top)
      let rel = deg - 135;
      if (rel < -45) rel += 360;
      manualVal = clamp(rel / 270, 0, 1);
    }

    cell.addEventListener("pointerdown", (e) => {
      dragging = true;
      pointerActive = true;
      updateFromPointer(e);
      cell.setPointerCapture(e.pointerId);
    });
    cell.addEventListener("pointermove", (e) => {
      if (dragging) updateFromPointer(e);
    });
    const stopDrag = () => {
      dragging = false;
    };
    cell.addEventListener("pointerup", stopDrag);
    cell.addEventListener("pointercancel", stopDrag);
    cell.addEventListener("pointerleave", () => {
      dragging = false;
      pointerActive = false;
    });

    let velocity = 0;
    function step(delta) {
      manualVal = clamp(Math.round(manualVal * 100 + delta) / 100, 0, 1);
    }
    cell.onwheel = (e) => {
      e.preventDefault();
      step(-Math.sign(e.deltaY));
    };
    cell.onkeydown = (e) => {
      if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        step(["ArrowRight", "ArrowUp"].includes(e.key) ? 1 : -1);
      }
    };
    function renderAt(phase, dt) {
      const target = dragging ? manualVal : Math.round(manualVal * 100) / 100;
      velocity = (velocity + (target - curVal) * 290 * dt) * Math.exp(-20 * dt);
      curVal = reduced.matches ? target : clamp(curVal + velocity * dt, 0, 1);
      const val = curVal;
      cell.setAttribute("aria-valuenow", Math.round(val * 100));
      surface(ctx, width, height);
      const sc = Math.min(width / 640, height / 360);
      const cx = width * 0.5;
      const cy = height * 0.52;

      // Subtle ambient radial light behind dial
      const ambient = ctx.createRadialGradient(
        cx,
        cy,
        20 * sc,
        cx,
        cy,
        175 * sc,
      );
      ambient.addColorStop(
        0,
        `rgba(255, 125, 80, ${(0.09 + val * 0.08).toFixed(3)})`,
      );
      ambient.addColorStop(0.55, "rgba(255, 92, 40, 0.035)");
      ambient.addColorStop(1, "rgba(4, 5, 7, 0)");
      ctx.fillStyle = ambient;
      ctx.beginPath();
      ctx.arc(cx, cy, 175 * sc, 0, TWO_PI);
      ctx.fill();

      const startRad = (135 * Math.PI) / 180;
      const sweepRad = (270 * Math.PI) / 180;
      const activeRad = startRad + sweepRad * val;

      // 60 crisp radial hairline ticks spanning 270°
      const numTicks = 60;
      const rInner = 98 * sc;
      const rOuterBase = 113 * sc;
      const rOuterMajor = 121 * sc;

      ctx.lineCap = "round";
      for (let i = 0; i < numTicks; i++) {
        const frac = i / (numTicks - 1);
        const ang = startRad + frac * sweepRad;
        const isMajor = i % 5 === 0;
        const rOut = isMajor ? rOuterMajor : rOuterBase;

        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const x0 = cx + ca * rInner;
        const y0 = cy + sa * rInner;
        const x1 = cx + ca * rOut;
        const y1 = cy + sa * rOut;

        // Smooth lighting edge right around val
        const lit = clamp((val - frac) * 28 + 1, 0, 1);

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);

        if (lit > 0.02) {
          const hot = clamp(1 - Math.abs(frac - val) * 7, 0, 1);
          const rC = Math.round(lerp(200, 255, hot));
          const gC = Math.round(lerp(200, 247, hot));
          const bC = Math.round(lerp(200, 240, hot));
          const alpha = lerp(0.14, 0.55 + 0.45 * frac + hot * 0.25, lit);

          if (hot > 0.25) {
            ctx.save();
            ctx.shadowColor = "rgba(255, 125, 80, 0.75)";
            ctx.shadowBlur = 9 * sc * hot;
            ctx.lineWidth = (isMajor ? 2.0 : 1.35) * sc;
            ctx.strokeStyle = `rgba(${rC},${gC},${bC},${Math.min(1, alpha).toFixed(3)})`;
            ctx.stroke();
            ctx.restore();
          } else {
            ctx.lineWidth = (isMajor ? 1.85 : 1.25) * sc;
            ctx.strokeStyle = `rgba(${rC},${gC},${bC},${Math.min(1, alpha).toFixed(3)})`;
            ctx.stroke();
          }
        } else {
          ctx.lineWidth = (isMajor ? 1.55 : 1.1) * sc;
          ctx.strokeStyle = isMajor
            ? "rgba(255, 255, 255, 0.22)"
            : "rgba(255, 255, 255, 0.14)";
          ctx.stroke();
        }
      }

      // Central hardware dial circle with metallic dark gradient & soft shadow
      const dialR = 82 * sc;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 28 * sc;
      ctx.shadowOffsetY = 12 * sc;
      const bodyGrad = ctx.createRadialGradient(
        cx - dialR * 0.25,
        cy - dialR * 0.35,
        dialR * 0.06,
        cx,
        cy,
        dialR,
      );
      bodyGrad.addColorStop(0, "#25262a");
      bodyGrad.addColorStop(0.62, "#181a1f");
      bodyGrad.addColorStop(1, "#111215");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, dialR, 0, TWO_PI);
      ctx.fill();
      ctx.restore();

      // 1px specular inner bevel
      const bevelGrad = ctx.createLinearGradient(
        cx - dialR,
        cy - dialR,
        cx + dialR,
        cy + dialR,
      );
      bevelGrad.addColorStop(0, "rgba(255, 255, 255, 0.18)");
      bevelGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.05)");
      bevelGrad.addColorStop(1, "rgba(255, 125, 80, 0.12)");
      ctx.strokeStyle = bevelGrad;
      ctx.lineWidth = 1.2 * sc;
      ctx.beginPath();
      ctx.arc(cx, cy, dialR - 0.8 * sc, 0, TWO_PI);
      ctx.stroke();

      // Subtle muted track ring hugging the dial rim
      const arcR = dialR + 4.5 * sc;
      ctx.beginPath();
      ctx.arc(cx, cy, arcR, startRad, startRad + sweepRad);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = 2.4 * sc;
      ctx.stroke();

      if (val > 0.004) {
        ctx.save();
        ctx.shadowColor = "rgba(255, 125, 80, 0.65)";
        ctx.shadowBlur = 12 * sc;
        const arcGrad = ctx.createLinearGradient(
          cx + Math.cos(startRad) * arcR,
          cy + Math.sin(startRad) * arcR,
          cx + Math.cos(activeRad) * arcR,
          cy + Math.sin(activeRad) * arcR,
        );
        arcGrad.addColorStop(0, "#913f26");
        arcGrad.addColorStop(0.55, "#ff5c28");
        arcGrad.addColorStop(1, "#ffd2ba");
        ctx.beginPath();
        ctx.arc(cx, cy, arcR, startRad, activeRad);
        ctx.strokeStyle = arcGrad;
        ctx.lineWidth = 2.8 * sc;
        ctx.stroke();
        ctx.restore();
      }

      const dotR = dialR - 11 * sc;
      const dotX = cx + Math.cos(activeRad) * dotR;
      const dotY = cy + Math.sin(activeRad) * dotR;

      const dotGlow = ctx.createRadialGradient(
        dotX,
        dotY,
        0,
        dotX,
        dotY,
        16 * sc,
      );
      dotGlow.addColorStop(0, "rgba(255, 230, 220, 0.95)");
      dotGlow.addColorStop(0.32, "rgba(255, 125, 80, 0.55)");
      dotGlow.addColorStop(1, "rgba(255, 125, 80, 0)");
      ctx.fillStyle = dotGlow;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 16 * sc, 0, TWO_PI);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(dotX, dotY, 3.6 * sc, 0, TWO_PI);
      ctx.fill();

      // Center tabular monospace percentage readout
      const pct = Math.round(val * 100);
      ctx.font = `600 ${Math.round(28 * sc)}px ${MONO_FONT}`;
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${pct}%`, cx, cy - 6 * sc);

      // Tiny tracked uppercase DAMPING label
      const subSz = Math.max(7.5, 9 * sc);
      ctx.font = `600 ${subSz}px ${SANS_FONT}`;
      ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
      drawTrackedText(ctx, "DAMPING", cx, cy + 19 * sc, subSz * 0.22);
    }

    return { canvas, resize, renderAt };
  }

  const instance = createCell2();

  let lastMs = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) * 0.001));
    lastMs = now;
    const phase = 0;
    instance.renderAt(phase, dt, false);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
