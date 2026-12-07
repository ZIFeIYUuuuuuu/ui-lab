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
      float satellite = length(p-vec2(drop.x,body.y))-drop.y; float h = max(drop.z - abs(main-satellite),0.) / drop.z; return min(main,satellite)-h*h*drop.z*.25;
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
      glass = mix(glass, vec3(.03,.045,.07), .79);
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
    const light = alternate === "light";
    const glow = ctx.createRadialGradient(width*.32,height*.23,0,width*.32,height*.23,Math.max(width,height)*.75);
    glow.addColorStop(0, light ? "#ffffff" : alternate === "plain" ? "#242529" : "#393b41");
    glow.addColorStop(1, light ? "#f2f3f5" : "#0d0e11");
    ctx.fillStyle = glow;
    ctx.fillRect(0,0,width,height);
    if (alternate === "plain") return;
    ctx.fillStyle = light ? "#32343812" : "#d4d6da29";
    for (let x=0;x<width;x+=16) ctx.fillRect(x,0,light ? .65 : 0,height);
    for (let y=0;y<height;y+=16) {
      if (light) ctx.fillRect(0,y,width,.65);
      else for (let x=0;x<width;x+=16) ctx.fillRect(x,y,1.2,1.2);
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

  function mountDynamicIsland(host, { onStateChange } = {}) {
    const stage = document.createElement("div");
    stage.className = "dynamic-island-stage";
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
      alternate = "dark",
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
      alternate = cool === true ? "light" : cool;
      paints();
    }
    function destroy() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      glass?.destroy();
      stage.remove();
    }

    const states = {
      idle: {
        title: "待机",
        detail: "所有通知已读",
        icon: "◌",
        half: 58,
        gap: -50,
      },
      music: {
        title: "夜航",
        detail: "正在播放",
        icon: "♫",
        half: 87,
        gap: 27,
      },
      timer: { title: "05:00", detail: "计时器", icon: "◷", half: 77, gap: 3 },
      call: {
        title: "来电通知",
        detail: "林 · 移动电话",
        icon: "↗",
        half: 98,
        gap: 38,
      },
    };
    const info = document.createElement("button");
    info.className = "island-info";
    info.type = "button";
    info.title = "点击切换通知状态";
    on(info,"click",cycle);
    function cycle() {
      const keys = Object.keys(states);
      setState(keys[(keys.indexOf(state)+1)%keys.length]);
    }
    const title = document.createElement("strong"),
      detail = document.createElement("small");
    info.append(title, detail);
    const orb = document.createElement("span");
    orb.className = "island-orb";
    orb.ariaHidden = "true";
    on(orb,"click",cycle);
    stage.append(info, orb);
    let state = "idle";
    const half = { x: 58, v: 0 },
      gap = { x: -50, v: 0 };
    function setState(key) {
      if (!Object.hasOwn(states, key)) throw RangeError("Unknown island state");
      const next = states[key];
      state = key;
      onStateChange?.(key);
      title.textContent = next.title;
      detail.textContent = next.detail;
      orb.textContent = next.icon;
      schedule();
    }
    function render(dt) {
      const next = states[state];
      const movingBody = advance(half, next.half, dt, motion.matches);
      const movingDrop = advance(gap, next.gap, dt, motion.matches);
      const scale = Math.min(1, width / 320),
        r = 32 * scale,
        satellite = 21 * scale;
      const hw = half.x * scale,
        edge = gap.x * scale;
      const extension = Math.max(0, edge + satellite * 2);
      const cx = width * 0.5 - extension * 0.5;
      const sx = cx + hw + edge + satellite;
      info.style.left = cx + "px";
      info.style.width = hw * 2 + "px";
      info.style.height = r * 2 + "px";
      orb.style.left = sx + "px";
      orb.style.width = orb.style.height = satellite * 2 + "px";
      orb.style.opacity = String(Math.min(1, Math.max(0, (gap.x + 18) / 20)));
      glass?.draw(
        width,
        height,
        [cx, height / 2, hw, r],
        [sx, satellite, 33 * scale],
        sx,
      );
      return movingBody || movingDrop;
    }
    setState("idle");
    paints();
    return {
      setState,
      setTheme,
      destroy,
      get state() {
        return state;
      },
    };
  }
  window.mountDynamicIsland = mountDynamicIsland;
})();
