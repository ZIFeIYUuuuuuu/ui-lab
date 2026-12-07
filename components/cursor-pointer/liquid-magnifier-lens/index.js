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
    "'SF Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smootherstep(t) {
    t = clamp(t, 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  // Crisp Apple-keynote spring-quintic ease with subtle controlled overshoot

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
         Shared WebGL2 Utilities (#version 300 es)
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
      console.error("WebGL2 Shader Error:", gl.getShaderInfoLog(s));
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
      console.error("WebGL2 Link Error:", gl.getProgramInfoLog(p));
      gl.deleteProgram(p);
      return null;
    }
    return p;
  }

  function uploadStaticTexture(gl, sourceCanvas, oldTex) {
    if (oldTex) gl.deleteTexture(oldTex);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      sourceCanvas,
    );
    return tex;
  }

  function createCell4() {
    const cell = document.getElementById("cell-4");
    const canvas = document.getElementById("canvas-4");
    const gl = canvas.getContext("webgl2", {
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });

    let width = 2,
      height = 2;
    let bgTex = null,
      program = null,
      vao = null;
    let uTex, uRes, uCenter, uRadius, uScale;

    let pointerActive = false;
    let ptrX = 0.5,
      ptrY = 0.5;
    let curX = 0.5,
      curY = 0.5;
    let interactBlend = 0;

    function buildBackdrop(w, h) {
      const off = document.createElement("canvas");
      off.width = Math.max(2, Math.round(w));
      off.height = Math.max(2, Math.round(h));
      const ctx = off.getContext("2d");
      const sc = off.width / 640;
      const cx = off.width * 0.5;
      const cy = off.height * 0.5;

      surface(ctx, w, h);

      // Architectural hairline crosshair & concentric measurement rings
      ctx.strokeStyle = "rgba(150, 150, 154, 0.2)";
      ctx.lineWidth = Math.max(1, 1.0 * sc);
      for (const rr of [76, 128, 180]) {
        ctx.beginPath();
        ctx.arc(cx, cy, rr * sc, 0, TWO_PI);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - 210 * sc, cy);
      ctx.lineTo(cx + 210 * sc, cy);
      ctx.moveTo(cx, cy - 140 * sc);
      ctx.lineTo(cx, cy + 140 * sc);
      ctx.stroke();

      // Razor-sharp tight-tracked display typography "Optics"
      const titleSz = Math.round(70 * sc);
      ctx.font = `700 ${titleSz}px ${SANS_FONT}`;
      ctx.fillStyle = palette.value === "light" ? "#18191b" : "#f1f1f2";
      drawTrackedText(ctx, "Optics", cx, off.height * 0.48, -titleSz * 0.04);

      // Subtle micro-label REFRACTION · 1.52 IOR
      const microSz = Math.max(8, 9.5 * sc);
      ctx.font = `600 ${microSz}px ${MONO_FONT}`;
      ctx.fillStyle = "#9ca3af";
      drawTrackedText(
        ctx,
        "REFRACTION · 1.52 IOR",
        cx,
        off.height * 0.67,
        microSz * 0.12,
      );

      return off;
    }

    if (gl) {
      const fsSrc = `#version 300 es
            precision highp float;
            in vec2 v_uv;
            out vec4 outColor;

            uniform sampler2D u_tex;
            uniform vec2 u_res;
            uniform vec2 u_center;
            uniform float u_radius;
            uniform float u_scale;

            void main() {
              vec2 px = v_uv * u_res;
              vec2 p = px - u_center;
              float dist = length(p);
              float d = dist - u_radius;

              vec3 bg = texture(u_tex, v_uv).rgb;

              // Soft realistic offset floating drop shadow
              vec2 shadowShift = vec2(4.0, -13.5) * u_scale;
              float dShadow = length(p - shadowShift) - u_radius * 0.96;
              float softShadow = 1.0 - smoothstep(-6.0 * u_scale, 30.0 * u_scale, dShadow);
              float contactShadow = 1.0 - smoothstep(-2.0 * u_scale, 10.0 * u_scale, dShadow + 3.0 * u_scale);
              vec3 shadowedBg = mix(bg, bg * vec3(0.75, 0.82, 0.92), softShadow * 0.34 + contactShadow * 0.14);

              float aa = 1.15 * u_scale;
              float inside = 1.0 - smoothstep(-aa, aa, d);
              if (inside <= 0.001) {
                outColor = vec4(shadowedBg, 1.0);
                return;
              }

              vec2 grad = dist > 1e-4 ? (p / dist) : vec2(0.0, 1.0);
              float rNorm = clamp(dist / u_radius, 0.0, 1.0);

              // Spherical convex dome curvature: interior magnification + dramatic edge refraction
              float rimProfile = pow(rNorm, 2.35);
              vec2 rimRefract = -grad * rimProfile * (30.0 * u_scale) / u_res;
              vec2 coreMag = -p * 0.14 / u_res;
              vec2 baseDisp = rimRefract + coreMag;

              // Exact RGB chromatic dispersion: 1.12 / 1.00 / 0.88
              vec2 uvR = clamp(v_uv + baseDisp * 1.12, 0.001, 0.999);
              vec2 uvG = clamp(v_uv + baseDisp * 1.00, 0.001, 0.999);
              vec2 uvB = clamp(v_uv + baseDisp * 0.88, 0.001, 0.999);

              vec3 refracted;
              refracted.r = texture(u_tex, uvR).r;
              refracted.g = texture(u_tex, uvG).g;
              refracted.b = texture(u_tex, uvB).b;

              vec2 dirA = normalize(vec2(-0.62, 0.78));
              vec2 dirB = normalize(vec2( 0.62, -0.78));
              float caustic = pow(rNorm, 2.6) * max(0.0, dot(grad, dirB));
              vec3 glass = refracted + vec3(0.85, 0.86, 0.89) * caustic * 0.24;

              // Subtle top-left dome reflection sheen
              float domeSheen = smoothstep(0.85, -0.25, dot(p / u_radius, -dirA)) * (1.0 - rNorm * 0.35);
              glass = mix(glass, vec3(1.0), domeSheen * 0.16);

              // Dual-direction Fresnel specular rim highlights
              float rimBand = pow(rNorm, 3.6);
              float fresnelA = pow(max(0.0, dot(grad, dirA)), 1.55) * rimBand;
              float fresnelB = pow(max(0.0, dot(grad, dirB)), 1.95) * rimBand;

              glass = mix(glass, vec3(0.99, 0.995, 1.0), clamp(fresnelA * 0.96, 0.0, 1.0));
              glass += vec3(0.85, 0.86, 0.89) * fresnelB * 0.54;

              // Crisp perimeter contour
              float strokeBand = smoothstep(0.92, 0.995, rNorm);
              float lightBias = clamp(dot(grad, dirA) * 0.5 + 0.5, 0.0, 1.0);
              vec3 contourCol = mix(vec3(0.56, 0.65, 0.78), vec3(1.0), lightBias);
              glass = mix(glass, contourCol, strokeBand * 0.58);

              outColor = vec4(mix(shadowedBg, clamp(glass, 0.0, 1.0), inside), 1.0);
            }
          `;

      program = createProgram(gl, FULLSCREEN_VS, fsSrc);
      uTex = gl.getUniformLocation(program, "u_tex");
      uRes = gl.getUniformLocation(program, "u_res");
      uCenter = gl.getUniformLocation(program, "u_center");
      uRadius = gl.getUniformLocation(program, "u_radius");
      uScale = gl.getUniformLocation(program, "u_scale");
      vao = gl.createVertexArray();
    }

    let backdrop;
    cell.onpointerdown = (e) => {
      cell.setPointerCapture(e.pointerId);
      setPointer(e);
    };
    cell.onkeydown = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      ptrX = clamp(
        ptrX + ({ ArrowRight: 0.04, ArrowLeft: -0.04 }[e.key] || 0),
        0.14,
        0.86,
      );
      ptrY = clamp(
        ptrY + ({ ArrowUp: 0.04, ArrowDown: -0.04 }[e.key] || 0),
        0.18,
        0.82,
      );
    };
    function resize(targetW, targetH) {
      const rect = cell.getBoundingClientRect();
      width = Math.max(2, Math.round(targetW || rect.width * MAX_DPR));
      height = Math.max(2, Math.round(targetH || rect.height * MAX_DPR));
      canvas.width = width;
      canvas.height = height;
      backdrop = buildBackdrop(width, height);
      if (gl) {
        gl.viewport(0, 0, width, height);
        bgTex = uploadStaticTexture(gl, backdrop, bgTex);
      }
    }

    new ResizeObserver(() => {
      resize();
    }).observe(cell);
    resize();

    function setPointer(e) {
      const rect = cell.getBoundingClientRect();
      ptrX = clamp((e.clientX - rect.left) / rect.width, 0.14, 0.86);
      ptrY = clamp(1.0 - (e.clientY - rect.top) / rect.height, 0.18, 0.82);
    }
    cell.addEventListener("pointerenter", (e) => {
      pointerActive = true;
      setPointer(e);
    });
    cell.addEventListener("pointermove", (e) => {
      pointerActive = true;
      setPointer(e);
    });
    cell.addEventListener("pointerleave", () => {
      pointerActive = false;
    });

    function renderAt(phase, dt, deterministic = false) {
      const blend = reduced.matches ? 1 : dampFactor(20, dt);
      const lx = (curX = lerp(curX, ptrX, blend)),
        ly = (curY = lerp(curY, ptrY, blend));
      const sc = width / 640;
      if (!gl) {
        const ctx = canvas.getContext("2d"),
          x = lx * width,
          y = (1 - ly) * height,
          r = 62 * sc;
        ctx.drawImage(backdrop, 0, 0);
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TWO_PI);
        ctx.strokeStyle = "#aaa";
        ctx.stroke();
        ctx.clip();
        ctx.translate(x, y);
        ctx.scale(1.6, 1.6);
        ctx.drawImage(backdrop, -x, -y);
        ctx.restore();
      }
      if (gl && program) {
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, bgTex);
        gl.uniform1i(uTex, 0);
        gl.uniform2f(uRes, width, height);
        gl.uniform2f(uCenter, lx * width, ly * height);
        gl.uniform1f(uRadius, 62.0 * sc);
        gl.uniform1f(uScale, sc);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }

    return {
      canvas,
      resize,
      rebuildTexture: () => {
        if (gl) bgTex = uploadStaticTexture(gl, backdrop, bgTex);
      },
      renderAt,
    };
  }

  const instance = createCell4();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (instance.rebuildTexture) instance.rebuildTexture();
    });
  }

  palette.onchange = () => instance.resize();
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
