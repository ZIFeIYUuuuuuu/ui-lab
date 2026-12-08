
    (() => {
      "use strict";
      let playbackSpeed = 1.0;
      const duration = 5.0;
      let phase = 0;

      const theme = document.querySelector('select');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const params = new URLSearchParams(location.search);
      document.body.dataset.compact = String(params.get('embed') === '1' || params.get('preview') === 'card');
      function backdrop(ctx,w,h) {
        const light = theme.selectedIndex === 1;
        const glow = ctx.createRadialGradient(w*.46,h*.45,0,w*.46,h*.45,w*.58);
        glow.addColorStop(0,light ? '#eeeef0' : '#27282c');
        glow.addColorStop(1,light ? '#cdcdd1' : '#101114');
        ctx.fillStyle = theme.selectedIndex === 2 ? '#242528' : glow;
        ctx.fillRect(0,0,w,h);
        const step = Math.max(8,w/64);
        ctx.fillStyle = light ? '#bfc0c5' : '#36373b';
        if(light) {
          for(let x=0;x<w;x+=step*2) ctx.fillRect(x,0,1,h);
          for(let y=0;y<h;y+=step*2) ctx.fillRect(0,y,w,1);
        } else if(theme.selectedIndex === 0) {
          for(let x=0;x<w;x+=step) for(let y=0;y<h;y+=step) ctx.fillRect(x,y,1.5,1.5);
        }
      }
      theme.onchange = () => { document.body.dataset.theme=theme.selectedIndex; instance.resize(); };
      const MAX_DPR = Math.min(window.devicePixelRatio || 1, 2);
      const TWO_PI = Math.PI * 2;
      const SANS_FONT = "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif";
      const MONO_FONT = "'SF Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

      /* ======================================================================
         Global State & Math / Easing Utilities
         ====================================================================== */
      const state = {
        playing: true,
        duration: 5.0,
        fps: 60,
        resW: 1280,
        resH: 1080,
        showTimecode: false,
        phase: 0,
        scrubbing: false,
        isExporting: false,
        cancelExport: false,
        lastExportUrl: null,
        lastExportFilename: 'ui-motion-masterpiece.mp4'
      };

      const toastEl = document.getElementById('toast');
      let toastTimer = null;
      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
      }

      function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
      function lerp(a, b, t) { return a + (b - a) * t; }

      function smootherstep(t) {
        t = clamp(t, 0, 1);
        return t * t * t * (t * (t * 6 - 15) + 10);
      }

      // Crisp Apple-keynote spring-quintic ease with subtle controlled overshoot
      function springQuint(t, overshoot = 0.065) {
        t = clamp(t, 0, 1);
        const s = smootherstep(t);
        const bump = Math.sin(t * Math.PI) * Math.sin(t * Math.PI * 2.0) * overshoot * (1 - t);
        return s + bump;
      }

      function smootherstepDeriv(t) {
        t = clamp(t, 0, 1);
        return 30 * t * t * (t - 1) * (t - 1);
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
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        let x = cx - total * 0.5;
        for (let i = 0; i < text.length; i++) {
          ctx.fillText(text[i], x, cy);
          x += widths[i] + trackingPx;
        }
      }

      function formatStageTimecode(seconds) {
        const whole = Math.floor(seconds);
        const mins = Math.floor(whole / 60);
        const secs = whole % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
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
          console.error('WebGL2 Shader Error:', gl.getShaderInfoLog(s));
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
          console.error('WebGL2 Link Error:', gl.getProgramInfoLog(p));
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
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
        return tex;
      }


      function createCell2() {
        const cell = document.getElementById('cell-2');
        const canvas = document.getElementById('canvas-2');
        const ctx = canvas.getContext('2d', { alpha: false });

        const COMMANDS = ['Deploy Shaders', 'Sync Optics', 'Export 60fps'];
        const SUGGESTIONS = ['GPU Pipeline · Ready', 'Optical SDF · 1.52 IOR', 'H.264 Loop · 60fps'];

        let width = 2, height = 2;
        let pointerActive = false;
        let ptrX = 0.5, ptrY = 0.5;
        let curPtrX = 0.5, curPtrY = 0.5;
        let interactBlend = 0;

        function resize(targetW, targetH) {
          const rect = cell.getBoundingClientRect();
          width = Math.max(2, Math.round(targetW || rect.width * MAX_DPR));
          height = Math.max(2, Math.round(targetH || rect.height * MAX_DPR));
          canvas.width = width;
          canvas.height = height;
        }

        new ResizeObserver(() => { resize(); }).observe(cell);
        resize();

        function setPointer(e) {
          const rect = cell.getBoundingClientRect();
          ptrX = clamp((e.clientX - rect.left) / rect.width, 0, 1);
          ptrY = clamp((e.clientY - rect.top) / rect.height, 0, 1);
        }
        cell.addEventListener('pointerenter', (e) => { pointerActive = true; setPointer(e); });
        cell.addEventListener('pointermove', (e) => { pointerActive = true; setPointer(e); });
        cell.addEventListener('pointerleave', () => { pointerActive = false; });

        // Exact rounded-rectangle perimeter point at normalized arc-length u in [0, 1)
        function sampleRoundedRectPerimeter(x, y, w, h, r, u) {
          u = ((u % 1) + 1) % 1;
          const straightW = Math.max(0, w - 2 * r);
          const straightH = Math.max(0, h - 2 * r);
          const arcLen = Math.PI * 0.5 * r;
          const perim = 2 * (straightW + straightH) + 4 * arcLen;
          let d = u * perim;

          if (d < straightW) return { x: x + r + d, y: y };
          d -= straightW;
          if (d < arcLen) {
            const a = -Math.PI * 0.5 + (d / arcLen) * Math.PI * 0.5;
            return { x: x + w - r + Math.cos(a) * r, y: y + r + Math.sin(a) * r };
          }
          d -= arcLen;
          if (d < straightH) return { x: x + w, y: y + r + d };
          d -= straightH;
          if (d < arcLen) {
            const a = (d / arcLen) * Math.PI * 0.5;
            return { x: x + w - r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r };
          }
          d -= arcLen;
          if (d < straightW) return { x: x + w - r - d, y: y + h };
          d -= straightW;
          if (d < arcLen) {
            const a = Math.PI * 0.5 + (d / arcLen) * Math.PI * 0.5;
            return { x: x + r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r };
          }
          d -= arcLen;
          if (d < straightH) return { x: x, y: y + h - r - d };
          d -= straightH;
          const a = Math.PI + (d / arcLen) * Math.PI * 0.5;
          return { x: x + r + Math.cos(a) * r, y: y + r + Math.sin(a) * r };
        }

        function renderAt(phase, dt, deterministic = false) {
          if (!deterministic) {
            interactBlend = lerp(interactBlend, pointerActive ? 1 : 0, dampFactor(8.0, dt));
            curPtrX = lerp(curPtrX, ptrX, dampFactor(12.0, dt));
            curPtrY = lerp(curPtrY, ptrY, dampFactor(12.0, dt));
          }
          const hoverAmt = deterministic ? 0 : interactBlend;

          ctx.fillStyle = '#050608';
          ctx.fillRect(0, 0, width, height);

          const sc = width / 640;
          const cx = width * 0.5;
          const cy = height * 0.45;

          backdrop(ctx,width,height);
          const pxMouse = curPtrX * width, pyMouse = curPtrY * height;
          // Command Pill geometry
          const pillW = 396 * sc;
          const pillH = 68 * sc;
          const pillX = cx - pillW * 0.5;
          const pillY = cy - pillH * 0.5;
          const pillR = 18 * sc;

          // Determine beam head position along exact perimeter (2 full orbits per loop for briskness)
          let beamU = (phase * 2.0) % 1;
          if (hoverAmt > 0.01) {
            const ang = Math.atan2(pyMouse - cy, pxMouse - cx); // -PI..PI
            const targetU = ((ang / TWO_PI) + 1.25) % 1;
            // Shortest angular interpolation
            let diff = targetU - beamU;
            if (diff > 0.5) diff -= 1;
            if (diff < -0.5) diff += 1;
            beamU = (beamU + diff * hoverAmt + 1) % 1;
          }

          const headPt = sampleRoundedRectPerimeter(pillX, pillY, pillW, pillH, pillR, beamU);

          // Soft cobalt bloom behind active edge
          const bloom = ctx.createRadialGradient(headPt.x, headPt.y, 0, headPt.x, headPt.y, 125 * sc);
          bloom.addColorStop(0, 'rgba(56, 189, 248, 0.30)');
          bloom.addColorStop(0.45, 'rgba(37, 99, 235, 0.14)');
          bloom.addColorStop(1, 'rgba(5, 6, 8, 0)');
          ctx.fillStyle = bloom;
          ctx.beginPath();
          ctx.arc(headPt.x, headPt.y, 125 * sc, 0, TWO_PI);
          ctx.fill();

          // Dark obsidian glass command pill body
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
          ctx.shadowBlur = 34 * sc;
          ctx.shadowOffsetY = 14 * sc;
          drawRoundedRect(ctx, pillX, pillY, pillW, pillH, pillR);
          const bodyGrad = ctx.createLinearGradient(pillX, pillY, pillX, pillY + pillH);
          bodyGrad.addColorStop(0, '#10131b');
          bodyGrad.addColorStop(1, '#090b10');
          ctx.fillStyle = bodyGrad;
          ctx.fill();
          ctx.restore();

          // Subtle diagonal glass sheen sweeping across pill interior
          ctx.save();
          drawRoundedRect(ctx, pillX, pillY, pillW, pillH, pillR);
          ctx.clip();
          const sheenX = lerp(pillX - 90 * sc, pillX + pillW + 90 * sc, (phase * 2.0) % 1);
          const sheenGrad = ctx.createLinearGradient(sheenX - 65 * sc, pillY, sheenX + 65 * sc, pillY + pillH);
          sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          sheenGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.055)');
          sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = sheenGrad;
          ctx.fillRect(pillX, pillY, pillW, pillH);
          ctx.restore();

          // Base 1px hairline border
          drawRoundedRect(ctx, pillX, pillY, pillW, pillH, pillR);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
          ctx.lineWidth = 1.1 * sc;
          ctx.stroke();

          // Orbiting specular light beam along exact rounded-rect perimeter
          const trailSteps = 34;
          const trailLen = 0.24;
          ctx.lineCap = 'round';
          for (let i = 0; i < trailSteps; i++) {
            const f0 = i / trailSteps;
            const f1 = (i + 1) / trailSteps;
            const p0 = sampleRoundedRectPerimeter(pillX, pillY, pillW, pillH, pillR, beamU - f0 * trailLen);
            const p1 = sampleRoundedRectPerimeter(pillX, pillY, pillW, pillH, pillR, beamU - f1 * trailLen);
            const intensity = Math.pow(1 - f0, 1.85);

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.lineWidth = (1.1 + 1.45 * intensity) * sc;
            const rC = Math.round(lerp(56, 255, intensity * intensity));
            const gC = Math.round(lerp(189, 255, intensity * intensity));
            const bC = Math.round(lerp(248, 255, intensity * intensity));
            ctx.strokeStyle = `rgba(${rC},${gC},${bC},${(intensity * 0.96).toFixed(3)})`;
            ctx.stroke();
          }

          // Search lens icon (left)
          const iconX = pillX + 28 * sc;
          const iconY = cy;
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.85 * sc;
          ctx.beginPath();
          ctx.arc(iconX, iconY - 1 * sc, 7.2 * sc, 0, TWO_PI);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(iconX + 5.2 * sc, iconY + 4.2 * sc);
          ctx.lineTo(iconX + 9.4 * sc, iconY + 8.4 * sc);
          ctx.stroke();

        }
        return { canvas, resize, renderAt };
      }

      const instance = createCell2();

      const input = document.querySelector('input');
      const nav = document.querySelector('nav');
      function filter() {
        nav.replaceChildren();
        for(const option of theme.options) {
          if(!option.text.includes(input.value.trim())) continue;
          const button=document.createElement('button');
          button.textContent=option.text;
          button.onclick=()=>{ theme.selectedIndex=option.index; theme.onchange(); input.value=''; filter(); input.focus(); };
          nav.append(button);
        }
        if(!nav.children.length) nav.textContent='没有匹配的命令';
      }
      input.oninput=filter;
      input.onkeydown=e=>{if(e.key==='Enter') nav.querySelector('button')?.click();};
      document.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();input.focus();}};
      filter();
      let lastMs = performance.now();
      function tick(now) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) * 0.001));
        lastMs = now;
        phase = reduced.matches ? 0.16 : (phase + (dt * playbackSpeed) / duration) % 1;
        instance.renderAt(phase, dt, false);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    })();
  
document.body.classList.toggle('card-preview',new URLSearchParams(location.search).get('preview')==='card');
