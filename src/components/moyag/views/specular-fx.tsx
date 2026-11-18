"use client";
// Specular Button 的 WebGL 描边层(2026-08-31 specbtn):ogl 全屏三角 + 圆角矩形 SDF,
// 全周 Edge 色细边线 + 随鼠标绕边游走的镜面高光,辉光经 -20px 外扩画布溢出钮体。
// 尺寸取自控件外壳，SSR 只出空 span，WebGL 全在 effect 里。
import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";

const PAD = 20;
const SPEED = 0.35; // 高光追鼠标的缓动系数
const PROXIMITY = 250; // 鼠标离钮多远内开始点亮(px)

const VERT = `#version 300 es
in vec2 position;void main(){gl_Position=vec4(position,0.,1.);}`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes,uHalf;uniform float uRadius,uAngle,uStrength,uThick;
uniform vec3 uEdge,uHi;out vec4 o;
float sdBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
  vec2 p=gl_FragCoord.xy-uRes*.5;
  float d=abs(sdBox(p,uHalf,uRadius));
  float line=exp(-d*d/(uThick*uThick*2.));
  float glow=exp(-d/3.5)*.28;
  float da=abs(mod(atan(p.y,p.x)-uAngle+3.14159265,6.2831853)-3.14159265);
  float shine=exp(-da*da/.5)*uStrength;
  vec3 c=uEdge*line*.5+mix(uHi,vec3(1.),.25)*(line+glow)*shine*.85;
  o=vec4(c,clamp(line*.5+(line+glow)*shine*.85,0.,1.));
}`;

const hex = (h: string): [number, number, number] =>
  [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];

export function SpecularFx({ edge = "#e87d70", highlight = "#c94e58" }: { edge?: string; highlight?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const host = ref.current;
    const shell = host?.parentElement;
    if (!host || !shell) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let renderer: Renderer;
    try {
      renderer = new Renderer({ alpha: true, premultipliedAlpha: false, dpr });
    } catch {
      return;
    }
    const gl = renderer.gl;
    if (!renderer.isWebgl2) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return;
    }
    host.appendChild(gl.canvas);
    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uRes: { value: [1, 1] },
        uHalf: { value: [1, 1] },
        uRadius: { value: 18 * dpr },
        uAngle: { value: 0 },
        uStrength: { value: 0 },
        uThick: { value: 1.3 * dpr },
        uEdge: { value: hex(edge) },
        uHi: { value: hex(highlight) },
      },
      transparent: true,
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    const u = program.uniforms;
    const resize = () => {
      const r = shell.getBoundingClientRect();
      renderer.setSize(r.width + PAD * 2, r.height + PAD * 2);
      u.uRes.value = [gl.canvas.width, gl.canvas.height];
      u.uHalf.value = [(r.width / 2) * dpr, (r.height / 2) * dpr];
      u.uRadius.value = Math.min(40, r.height / 2) * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(shell);
    let mx = -1e4, my = -1e4, angle = 0, strength = 0, raf = 0;
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener("pointermove", onMove, { passive: true });
    const loop = () => {
      const r = shell.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dist = Math.max(0, Math.hypot(mx - cx, my - cy) - r.width / 2);
      const target = Math.min(1, Math.max(0, 1 - dist / PROXIMITY));
      // 画布 y 朝上,屏幕 y 朝下:取负号对齐
      const ta = Math.atan2(-(my - cy), mx - cx);
      let da = ta - angle;
      da -= Math.round(da / (2 * Math.PI)) * 2 * Math.PI;
      angle += da * SPEED;
      strength += (target - strength) * SPEED;
      u.uAngle.value = angle;
      u.uStrength.value = strength;
      renderer.render({ scene: mesh });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      gl.canvas.remove();
    };
  }, [edge, highlight]);
  return <span ref={ref} className="sb-fx" aria-hidden />;
}
