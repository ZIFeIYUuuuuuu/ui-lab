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

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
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

  function createCell5() {
    const cell = document.getElementById("cell-5");
    const canvas = document.getElementById("canvas-5");
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });

    const trackCanvas = document.createElement("canvas");
    const trackCtx = trackCanvas.getContext("2d", { alpha: false });

    let width = 2,
      height = 2;
    let dynTex = null,
      program = null,
      vao = null;
    let uTex, uRes, uCenter, uHalfSize, uLift, uScale;

    let pointerActive = false;
    let dragging = false;
    let manualVal = 0;
    let curVal = 0;
    let curVel = 0;
    let interactBlend = 0;

    if (gl) {
      const fsSrc = `#version 300 es
            precision highp float;
            in vec2 v_uv;
            out vec4 outColor;

            uniform sampler2D u_tex;
            uniform vec2 u_res;
            uniform vec2 u_center;
            uniform vec2 u_halfSize;
            uniform float u_lift;
            uniform float u_scale;

            float sdRoundedBox(vec2 p, vec2 b, float r) {
              vec2 q = abs(p) - b + vec2(r);
              return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
            }

            vec2 gradCapsule(vec2 p, float halfLen) {
              vec2 q = p;
              q.x -= clamp(q.x, -halfLen, halfLen);
              float len = length(q);
              return len > 1e-4 ? (q / len) : vec2(0.0, 1.0);
            }

            void main() {
              vec2 px = v_uv * u_res;
              vec2 p = px - u_center;
              float r = u_halfSize.y;
              float halfLen = max(0.0, u_halfSize.x - r);
              float d = sdRoundedBox(p, u_halfSize, r);

              vec3 bg = texture(u_tex, v_uv).rgb;

              // Dynamic floating shadow expanding as thumb lifts during transit
              vec2 shadowShift = vec2(2.0, -9.5 - u_lift * 6.5) * u_scale;
              float dShadow = sdRoundedBox(p - shadowShift, u_halfSize * vec2(0.96, 0.94), r * 0.94);
              float softShadow = 1.0 - smoothstep(-5.0 * u_scale, (24.0 + u_lift * 12.0) * u_scale, dShadow);
              float contactShadow = 1.0 - smoothstep(-2.0 * u_scale, 8.0 * u_scale, dShadow + 2.5 * u_scale);
              vec3 shadowedBg = mix(bg, bg * vec3(0.72, 0.80, 0.92), softShadow * 0.36 + contactShadow * 0.16);

              float aa = 1.15 * u_scale;
              float inside = 1.0 - smoothstep(-aa, aa, d);
              if (inside <= 0.001) {
                outColor = vec4(shadowedBg, 1.0);
                return;
              }

              vec2 grad = gradCapsule(p, halfLen);
              float bezelW = r * 0.78;
              float edgeT = clamp(1.0 + d / bezelW, 0.0, 1.0);

              // Strong convex optical lens magnifying vertical hairline ticks & glowing fill edge
              float rimProfile = pow(edgeT, 2.0);
              vec2 rimRefract = -grad * rimProfile * (26.0 * u_scale) / u_res;
              vec2 coreMag = -p * 0.155 / u_res;
              vec2 baseDisp = rimRefract + coreMag;

              // Exact RGB chromatic dispersion: 1.12 / 1.00 / 0.88
              vec2 uvR = clamp(v_uv + baseDisp * 1.12, 0.001, 0.999);
              vec2 uvG = clamp(v_uv + baseDisp * 1.00, 0.001, 0.999);
              vec2 uvB = clamp(v_uv + baseDisp * 0.88, 0.001, 0.999);

              vec3 refracted;
              refracted.r = texture(u_tex, uvR).r;
              refracted.g = texture(u_tex, uvG).g;
              refracted.b = texture(u_tex, uvB).b;

              vec2 dirA = normalize(vec2(-0.60, 0.80));
              vec2 dirB = normalize(vec2( 0.60, -0.80));

              // Translucent water-drop dome sheen & lower caustic
              vec3 glass = mix(refracted, vec3(0.97, 0.99, 1.0), 0.12);
              vec2 normP = p / max(u_halfSize, vec2(1.0));
              float domeSheen = smoothstep(0.85, -0.55, normP.x * 0.42 - normP.y * 0.95) * (1.0 - edgeT * 0.35);
              glass = mix(glass, vec3(1.0), domeSheen * 0.24);

              float caustic = pow(edgeT, 2.3) * max(0.0, dot(grad, dirB));
              glass += vec3(0.85, 0.86, 0.89) * caustic * 0.26;

              // Crisp dual-direction Fresnel rim highlights
              float rimBand = pow(edgeT, 3.2);
              float fresnelA = pow(max(0.0, dot(grad, dirA)), 1.45) * rimBand;
              float fresnelB = pow(max(0.0, dot(grad, dirB)), 1.85) * rimBand;

              glass = mix(glass, vec3(0.99, 0.995, 1.0), clamp(fresnelA * 0.96, 0.0, 1.0));
              glass += vec3(0.85, 0.86, 0.89) * fresnelB * 0.56;

              float strokeBand = smoothstep(0.90, 0.992, edgeT);
              float lightBias = clamp(dot(grad, dirA) * 0.5 + 0.5, 0.0, 1.0);
              vec3 contourCol = mix(vec3(0.54, 0.68, 0.86), vec3(1.0), lightBias);
              glass = mix(glass, contourCol, strokeBand * 0.62);

              outColor = vec4(mix(shadowedBg, clamp(glass, 0.0, 1.0), inside), 1.0);
            }
          `;

      program = createProgram(gl, FULLSCREEN_VS, fsSrc);
      uTex = gl.getUniformLocation(program, "u_tex");
      uRes = gl.getUniformLocation(program, "u_res");
      uCenter = gl.getUniformLocation(program, "u_center");
      uHalfSize = gl.getUniformLocation(program, "u_halfSize");
      uLift = gl.getUniformLocation(program, "u_lift");
      uScale = gl.getUniformLocation(program, "u_scale");
      vao = gl.createVertexArray();
    }

    function resize(targetW, targetH) {
      const rect = cell.getBoundingClientRect();
      width = Math.max(2, Math.round(targetW || rect.width * MAX_DPR));
      height = Math.max(2, Math.round(targetH || rect.height * MAX_DPR));
      canvas.width = width;
      canvas.height = height;
      trackCanvas.width = width;
      trackCanvas.height = height;
      if (gl) {
        gl.viewport(0, 0, width, height);
        if (dynTex) gl.deleteTexture(dynTex);
        dynTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, dynTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          width,
          height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
      }
    }

    new ResizeObserver(() => {
      resize();
    }).observe(cell);
    resize();

    cell.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) manualVal = 1 - Math.round(manualVal);
      }
    };
    function setValFromPointer(e) {
      const rect = cell.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      manualVal = clamp(((nx - 0.5) * 640) / 118 + 0.5, 0, 1);
    }

    let downX = 0;
    cell.addEventListener("pointerdown", (e) => {
      const box = cell.getBoundingClientRect();
      if (
        Math.abs(e.clientX - box.left - box.width / 2) > box.width * 0.15 ||
        Math.abs(e.clientY - box.top - box.height / 2) > (box.width * 37) / 640
      )
        return;
      dragging = true;
      pointerActive = true;
      downX = e.clientX;
      cell.setPointerCapture(e.pointerId);
    });
    cell.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (Math.abs(e.clientX - downX) > 4) {
        setValFromPointer(e);
      }
    });
    cell.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      if (Math.abs(e.clientX - downX) <= 4) {
        manualVal = 1 - Math.round(manualVal);
      } else {
        manualVal = manualVal > 0.5 ? 1 : 0;
      }
      dragging = false;
    });
    cell.addEventListener("pointercancel", () => {
      dragging = false;
      manualVal = Math.round(manualVal);
    });
    cell.addEventListener("pointerleave", () => {
      dragging = false;
      pointerActive = false;
    });

    function renderAt(phase, dt, deterministic = false) {
      const prev = curVal;
      curVal = reduced.matches
        ? manualVal
        : lerp(curVal, manualVal, dampFactor(16, dt));
      const val = curVal,
        vel = reduced.matches
          ? 0
          : (dragging ? 0.4 : 0) + ((val - prev) / dt) * 0.45;
      cell.setAttribute("aria-checked", String(manualVal >= 0.5));
      const sc = width / 640;
      const cx = width * 0.5;
      const cy = height * 0.5;

      const trackW = 192 * sc;
      const trackH = 74 * sc;
      const trackX = cx - trackW * 0.5;
      const trackY = cy - trackH * 0.5;
      const trackR = trackH * 0.5;

      const thumbMargin = 6 * sc;
      const thumbBaseR = trackR - thumbMargin;
      const minThumbX = trackX + thumbMargin + thumbBaseR;
      const maxThumbX = trackX + trackW - thumbMargin - thumbBaseR;
      const thumbX = lerp(minThumbX, maxThumbX, val);

      surface(trackCtx, width, height);

      if (val > 0.01) {
        const aura = trackCtx.createRadialGradient(
          cx + (val - 0.5) * 40 * sc,
          cy,
          10 * sc,
          cx,
          cy,
          185 * sc,
        );
        aura.addColorStop(0, `rgba(255, 125, 80, ${(0.22 * val).toFixed(3)})`);
        aura.addColorStop(
          0.55,
          `rgba(255, 92, 40, ${(0.08 * val).toFixed(3)})`,
        );
        aura.addColorStop(1, "rgba(248, 249, 251, 0)");
        trackCtx.fillStyle = aura;
        trackCtx.fillRect(0, 0, width, height);
      }

      // Minimal uppercase labels OFF (left) and ON (right)
      const labelSz = Math.max(8, 10.5 * sc);
      trackCtx.font = `600 ${labelSz}px ${MONO_FONT}`;
      const offAlpha = lerp(0.55, 0.28, val);
      trackCtx.fillStyle = `rgba(220, 220, 224, ${offAlpha.toFixed(3)})`;
      drawTrackedText(trackCtx, "OFF", trackX - 78 * sc, cy, labelSz * 0.14);

      const onR = Math.round(lerp(148, 37, val));
      const onG = Math.round(lerp(163, 99, val));
      const onB = Math.round(lerp(184, 235, val));
      trackCtx.fillStyle = val > 0.5 ? "#ff784c" : "#939397";
      drawTrackedText(
        trackCtx,
        "ON",
        trackX + trackW + 76 * sc,
        cy,
        labelSz * 0.14,
      );

      // Recessed sculptural pill track
      trackCtx.save();
      drawRoundedRect(trackCtx, trackX, trackY, trackW, trackH, trackR);
      const trackGrad = trackCtx.createLinearGradient(
        trackX,
        trackY,
        trackX,
        trackY + trackH,
      );
      trackGrad.addColorStop(0, "#111215");
      trackGrad.addColorStop(0.45, "#191a1d");
      trackGrad.addColorStop(1, "#27282c");
      trackCtx.fillStyle = trackGrad;
      trackCtx.fill();
      trackCtx.clip();

      if (val > 0.005) {
        const fillW = lerp(trackH, trackW, val);
        drawRoundedRect(trackCtx, trackX, trackY, fillW, trackH, trackR);
        const activeGrad = trackCtx.createLinearGradient(
          trackX,
          cy,
          trackX + trackW,
          cy,
        );
        activeGrad.addColorStop(0, "#913f26");
        activeGrad.addColorStop(0.58, "#db5026");
        activeGrad.addColorStop(1, "#ff5c28");
        trackCtx.globalAlpha = clamp(val * 1.4, 0, 1);
        trackCtx.fillStyle = activeGrad;
        trackCtx.fill();
        trackCtx.globalAlpha = 1;
      }

      // Fine evenly spaced vertical hairline tick marks inside the track
      const tickCount = 13;
      const tickStartX = trackX + 26 * sc;
      const tickEndX = trackX + trackW - 26 * sc;
      const fillEdgeX = trackX + lerp(trackH * 0.5, trackW - 10 * sc, val);
      trackCtx.lineCap = "round";
      for (let i = 0; i < tickCount; i++) {
        const u = i / (tickCount - 1);
        const tx = lerp(tickStartX, tickEndX, u);
        const isMajor = i % 3 === 0;
        const th = (isMajor ? 22 : 14) * sc;
        const insideBlue = val > 0.04 && tx <= fillEdgeX;
        trackCtx.beginPath();
        trackCtx.moveTo(tx, cy - th * 0.5);
        trackCtx.lineTo(tx, cy + th * 0.5);
        trackCtx.lineWidth = (isMajor ? 1.85 : 1.35) * sc;
        trackCtx.strokeStyle = insideBlue
          ? "rgba(255, 255, 255, 0.48)"
          : "rgba(220, 220, 224, 0.17)";
        trackCtx.stroke();
      }

      // Subtle inner recessed top shadow inside track
      drawRoundedRect(
        trackCtx,
        trackX + 0.5 * sc,
        trackY + 0.5 * sc,
        trackW - 1 * sc,
        trackH - 1 * sc,
        trackR,
      );
      trackCtx.strokeStyle = "rgba(220, 220, 224, 0.08)";
      trackCtx.lineWidth = 2.0 * sc;
      trackCtx.stroke();
      trackCtx.restore();

      // Outer crisp specular lip
      drawRoundedRect(trackCtx, trackX, trackY, trackW, trackH, trackR);
      trackCtx.strokeStyle = "rgba(220, 220, 224, 0.07)";
      trackCtx.lineWidth = 1.15 * sc;
      trackCtx.stroke();

      // Velocity-coupled horizontal stretch (+24%) & slight lift during transit
      const absV = clamp(Math.abs(vel), 0, 1.0);
      const halfW = thumbBaseR * (1.0 + 0.24 * absV);
      const halfH = thumbBaseR * (1.0 - 0.04 * absV);

      if (!gl) {
        const ctx = canvas.getContext("2d");
        ctx.drawImage(trackCanvas, 0, 0);
        ctx.beginPath();
        ctx.ellipse(thumbX, cy, halfW, halfH, 0, 0, TWO_PI);
        ctx.fillStyle = "#ffffff42";
        ctx.fill();
        ctx.strokeStyle = "#ffffffaa";
        ctx.stroke();
      }
      if (gl && program && dynTex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, dynTex);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          trackCanvas,
        );

        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.uniform1i(uTex, 0);
        gl.uniform2f(uRes, width, height);
        gl.uniform2f(uCenter, thumbX, cy);
        gl.uniform2f(uHalfSize, halfW, halfH);
        gl.uniform1f(uLift, absV);
        gl.uniform1f(uScale, sc);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }

    return { canvas, resize, renderAt };
  }

  const instance = createCell5();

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
