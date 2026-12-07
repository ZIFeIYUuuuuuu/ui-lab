/* Adapted from Dinggao UI. Copyright (c) 2026 Vane. See LICENSE. */
(() => {
  function createGlass(canvas) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) return null;
    const vs = `#version 300 es
    void main() {
      vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(p * 2. - 1., 0., 1.);
    }`;
    const fs = `#version 300 es
    precision highp float;
    uniform sampler2D scene;
    uniform vec2 size;
    uniform vec4 body; // center, half width, radius in CSS pixels
    uniform vec3 drop; // center x, radius, fusion distance
    uniform float lightX;
    uniform float ratio;
    out vec4 color;

    float distanceToGlass(vec2 p) {
      vec2 q = p - body.xy;
      q.x -= clamp(q.x, body.w-body.z, body.z-body.w);
      float main = length(q) - body.w;
      return main;
    }
    void main() {
      vec2 p = gl_FragCoord.xy / ratio;
      vec2 uv = p / size;
      vec3 bg = texture(scene, uv).rgb;
      float d = distanceToGlass(p);
      float shadow = exp(-max(0., distanceToGlass(p + vec2(0.,9.))) / 11.);
      bg *= 1. - .28 * shadow;
      if (d > 1.) {color = vec4(bg,1.); return;}
      vec2 n = normalize(vec2(distanceToGlass(p+vec2(.5,0.))-distanceToGlass(p-vec2(.5,0.)),
                              distanceToGlass(p+vec2(0.,.5))-distanceToGlass(p-vec2(0.,.5))) + vec2(.00001));
      float edge = clamp(1.+d/(body.w*.74),0.,1.);
      vec2 disp = (-n * pow(edge,2.05) * 25.5 - (p-body.xy)*.075) / size;
      vec3 glass = vec3(texture(scene,uv+disp*1.12).r,texture(scene,uv+disp).g,texture(scene,uv+disp*.88).b);
      glass = mix(glass, vec3(.98,.96,.92), .34);
      float rim = pow(edge,3.3);
      vec2 key = normalize(vec2(-.62,.78));
      float spec = pow(max(0.,dot(n,key)),1.5);
      float fill = pow(max(0.,dot(n,-key)),1.9);
      glass = mix(glass,vec3(1.),rim*spec*.95);
      glass += vec3(.22,.74,.97)*rim*fill*.56;
      glass += vec3(.22)*exp(-abs(p.x-lightX)/42.)*(rim+.13);
      glass = mix(glass,vec3(.93,.98,1.),smoothstep(.93,1.,edge)*.65);
      color = vec4(mix(bg,glass,1.-smoothstep(-.75,.75,d)),1.);
    }`;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc = Object.fromEntries(
      ["size", "body", "drop", "lightX", "ratio"].map((key) => [
        key,
        gl.getUniformLocation(program, key),
      ]),
    );
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const parameter of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, parameter, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return {
      upload(image) {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          image,
        );
        gl.viewport(0, 0, canvas.width, canvas.height);
      },
      draw(w, h, body, drop, light) {
        gl.uniform2f(loc.size, w, h);
        gl.uniform1f(loc.ratio, canvas.width / w);
        gl.uniform4fv(loc.body, body);
        gl.uniform3fv(loc.drop, drop);
        gl.uniform1f(loc.lightX, light);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      destroy() {
        gl.deleteTexture(texture);
        gl.deleteProgram(program);
      },
    };
  }
  // The same printed scene supplies both the visible surface and its refracted samples.
  function drawPrint(canvas, width, height, alternate) {
    const ctx = canvas.getContext("2d");
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    const ink = alternate
      ? ["#1c2735", "#29485f", "#5a8b9f", "#afc8bd", "#ead9b6"]
      : ["#251f3c", "#67314c", "#b04c58", "#ed8966", "#f7c890"];
    ctx.fillStyle = ink[0];
    ctx.fillRect(0, 0, width, height);
    const bands = 145;
    for (let i = 0; i < bands; i++) {
      const t = i / (bands - 1);
      ctx.beginPath();
      for (let x = -2; x <= width + 8; x += 6) {
        const u = x / width;
        const wave =
          0.2 * Math.sin(5.8 * u + 2.7 * t) +
          0.12 * Math.cos(7.8 * u - 3.6 * t);
        const y = height * (-0.64 + 2.3 * t + wave);
        if (x === -2) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(width + 8, height * 2);
      ctx.lineTo(-2, height * 2);
      ctx.closePath();
      ctx.fillStyle = ink[Math.floor(i / 9) % ink.length];
      ctx.fill();
      ctx.strokeStyle = "rgba(252,234,216,.21)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }
  function advance(s, target, dt, reduced) {
    if (reduced || (Math.abs(target - s.x) < 0.001 && Math.abs(s.v) < 0.01)) {
      s.x = target;
      s.v = 0;
      return false;
    }
    s.v += ((target - s.x) * 360 - s.v * 25) * dt;
    s.x += s.v * dt;
    return true;
  }
  function drawDockIcon(ctx, type, cx, cy, r, sc) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#0b0c10";
    ctx.fillStyle = "#0b0c10";
    ctx.lineWidth = Math.max(1.5, 2.0 * sc);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (type === 0) {
      // Compass
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.42, -r * 0.42);
      ctx.lineTo(r * 0.14, r * 0.14);
      ctx.lineTo(-r * 0.42, r * 0.42);
      ctx.lineTo(-r * 0.14, -r * 0.14);
      ctx.closePath();
      ctx.fill();
    } else if (type === 1) {
      // Layers
      const w = r * 0.96,
        h = r * 0.42;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.85);
      ctx.lineTo(w, -r * 0.35);
      ctx.lineTo(0, r * 0.15);
      ctx.lineTo(-w, -r * 0.35);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-w * 0.92, r * 0.12);
      ctx.lineTo(0, r * 0.58);
      ctx.lineTo(w * 0.92, r * 0.12);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-w * 0.85, r * 0.52);
      ctx.lineTo(0, r * 0.95);
      ctx.lineTo(w * 0.85, r * 0.52);
      ctx.stroke();
    } else if (type === 2) {
      // Sliders
      const span = r * 0.95;
      const ys = [-r * 0.56, 0, r * 0.56];
      const ks = [-r * 0.28, r * 0.32, -r * 0.12];
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-span, ys[i]);
        ctx.lineTo(span, ys[i]);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ks[i], ys[i], r * 0.21, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Four-Point Spark
      const o = r * 0.98;
      const inn = r * 0.26;
      ctx.beginPath();
      ctx.moveTo(0, -o);
      ctx.quadraticCurveTo(0, 0, o, 0);
      ctx.quadraticCurveTo(0, 0, 0, o);
      ctx.quadraticCurveTo(0, 0, -o, 0);
      ctx.quadraticCurveTo(0, 0, 0, -o);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(o * 0.72, -o * 0.68, inn * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function mountFloatingDock(
    host,
    { labels = ["探索", "图层", "调节", "灵感"], onSelect } = {},
  ) {
    if (labels.length !== 4) throw RangeError("Provide four dock labels");
    const stage = document.createElement("div");
    stage.className = "floating-dock-stage";
    const canvas = document.createElement("canvas");
    const print = document.createElement("canvas");
    stage.append(canvas);
    host.append(stage);
    const events = new AbortController();
    const on = (el, name, fn) =>
      el.addEventListener(name, fn, { signal: events.signal });
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let glass = createGlass(canvas);
    let width = 1,
      height = 1,
      alternate = false,
      frame = 0,
      last = 0;
    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function paints() {
      width = stage.clientWidth;
      height = stage.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = print.width = Math.round(width * dpr);
      canvas.height = print.height = Math.round(height * dpr);
      drawPrint(print, width, height, alternate);
      if (glass) glass.upload(print);
      print.hidden = !!glass;
      canvas.hidden = !glass;
      if (!print.parentElement) stage.prepend(print);
      stage.dataset.renderer = glass ? "webgl2" : "canvas2d";
      schedule();
    }
    on(canvas, "webglcontextlost", (event) => {
      event.preventDefault();
      glass = null;
      paints();
    });
    on(canvas, "webglcontextrestored", () => {
      glass = createGlass(canvas);
      paints();
    });
    on(motion, "change", schedule);
    const observer = new ResizeObserver(paints);
    observer.observe(stage);
    function tick(now) {
      frame = 0;
      const dt = Math.min(0.025, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (render(dt)) schedule();
    }
    function setTheme(cool) {
      alternate = !!cool;
      paints();
    }
    function destroy() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      glass?.destroy();
      stage.remove();
    }

    const nav = document.createElement("nav");
    nav.className = "floating-dock-nav";
    nav.ariaLabel = "工具导航";
    stage.append(nav);
    let pointer = null,
      pressed = -1,
      selected = 0;
    const scales = labels.map(() => ({ x: 1, v: 0 }));
    const light = { x: 0, v: 0 };
    const buttons = labels.map((label, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.ariaLabel = label;
      b.title = label;
      const glyph = document.createElement("canvas");
      glyph.width = glyph.height = 96;
      const ctx = glyph.getContext("2d");
      ctx.scale(3, 3);
      drawDockIcon(ctx, i, 16, 16, 10, 1);
      b.append(glyph);
      nav.append(b);
      on(b, "focus", () => {
        pointer = b.offsetLeft + b.offsetWidth / 2;
        schedule();
      });
      on(b, "blur", () => {
        pointer = null;
        schedule();
      });
      on(b, "pointerdown", () => {
        pressed = i;
        schedule();
      });
      on(b, "click", () => {
        pressed = -1;
        scales[i].v = motion.matches ? 0 : -2.4;
        select(i);
        onSelect?.(i, label);
      });
      return b;
    });
    function select(i) {
      if (!Number.isInteger(i) || i < 0 || i >= buttons.length)
        throw RangeError("Invalid dock index");
      selected = i;
      buttons.forEach((b, j) =>
        b.setAttribute("aria-pressed", String(i === j)),
      );
      schedule();
    }
    on(nav, "pointermove", (e) => {
      pointer = e.clientX - nav.getBoundingClientRect().left;
      schedule();
    });
    on(nav, "pointerleave", () => {
      pointer = null;
      pressed = -1;
      schedule();
    });
    on(window, "pointerup", () => {
      pressed = -1;
      schedule();
    });
    on(window, "pointercancel", () => {
      pressed = -1;
      schedule();
    });
    function render(dt) {
      const w = nav.offsetWidth,
        h = nav.offsetHeight;
      let active = advance(
        light,
        pointer ??
          buttons[selected].offsetLeft + buttons[selected].offsetWidth / 2,
        dt,
        motion.matches,
      );
      buttons.forEach((b, i) => {
        const distance = b.offsetLeft + b.offsetWidth / 2 - (pointer ?? -1000);
        const near = Math.exp((-distance * distance) / (2 * 34 * 34));
        const target = motion.matches
          ? 1
          : 1 + 0.24 * near - (pressed === i ? 0.27 : 0);
        if (advance(scales[i], target, dt, motion.matches)) active = true;
        b.firstChild.style.transform = "scale(" + scales[i].x + ")";
      });
      glass?.draw(
        width,
        height,
        [width / 2, height / 2, w / 2, h / 2],
        [0, 0, 1],
        (width - w) / 2 + light.x,
      );
      return active;
    }
    select(0);
    paints();
    return {
      select,
      setTheme,
      destroy,
      get selected() {
        return selected;
      },
    };
  }
  window.mountFloatingDock = mountFloatingDock;
})();
