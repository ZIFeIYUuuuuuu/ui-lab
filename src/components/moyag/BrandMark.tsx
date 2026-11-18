"use client";

// MOYAG 品牌字标(方案B·逐字浮现,2026-08-30 Andrew 定,替代方案A弹跳):
// loop(加载中):moyag 五字母依次上浮淡入→停留→淡出,循环;圆点随循环在缺角处弹入弹出。
// settle(加载完):字母全部定住,圆点带回弹「啪」地落定在 g 右上肩缺角,不再消失。
// 圆点定位=运行时自校准:实测 o/g 包围盒,按官方 logo 比例(直径0.35H,中心=g右缘+0.20H,o顶线-0.02H)
// 动态摆放,不写死 em 值,字体渲染差异不再造成偏位。缺角楔形随 g 字形走(em 相对量,稳定)。
// 自包含:样式/字体全内联,不碰 globals.css;颜色走 token,暗色自动成立。

import { useEffect, useRef } from "react";

type Props = {
  /** 字标字号,默认 clamp(40px, 8vw, 64px);站内加载态用小档 */
  size?: string;
  /** loop=加载循环;settle=定格收尾 */
  phase?: "loop" | "settle";
};

export function BrandMark({ size, phase = "loop" }: Props) {
  const mkRef = useRef<HTMLSpanElement>(null);
  const oRef = useRef<HTMLSpanElement>(null);
  const gRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mk = mkRef.current, o = oRef.current, g = gRef.current, dot = dotRef.current;
    if (!mk || !o || !g || !dot) return;
    let disposed = false;
    const place = () => {
      if (disposed) return;
      const m = mk.getBoundingClientRect();
      const or = o.getBoundingClientRect();
      const gr = g.getBoundingClientRect();
      if (or.height === 0 || m.width === 0) return; // 尚未布局,等 ResizeObserver 再来
      const H = or.height;                          // x 高度带(o 的包围盒高,含 overshoot)
      const dia = 0.35 * H;                         // 官方 logo 实测:圆点直径=0.35H
      const cx = gr.right - m.left + 0.2 * H;       // 中心 x=g 右缘+0.20H(大半悬在 g 外)
      const cy = or.top - m.top - 0.02 * H;         // 中心 y=顶线上方 0.02H
      dot.style.width = dot.style.height = `${dia}px`;
      dot.style.left = `${cx - dia / 2}px`;
      dot.style.top = `${cy - dia / 2}px`;
      dot.style.visibility = "visible";
    };
    const ready: Promise<unknown> = document.fonts?.ready ?? Promise.resolve();
    ready.then(place);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
    ro?.observe(mk);
    return () => { disposed = true; ro?.disconnect(); };
  }, []);

  return (
    <span
      ref={mkRef}
      className="moyag-rise__mark"
      data-phase={phase}
      style={{ fontSize: size ?? "clamp(40px, 8vw, 64px)" }}
      aria-hidden="true"
    >
      <span className="moyag-rise__l moyag-rise__l1">m</span>
      <span ref={oRef} className="moyag-rise__l moyag-rise__l2">o</span>
      <span className="moyag-rise__l moyag-rise__l3">y</span>
      <span className="moyag-rise__l moyag-rise__l4">a</span>
      <span ref={gRef} className="moyag-rise__l moyag-rise__l5">g</span>
      {/* 圆点:JS 自校准定位后才可见(visibility),动画只管透明度/缩放 */}
      <span ref={dotRef} className="moyag-rise__dot" />
      <style>{`
        @font-face{
          font-family:"MoyagBoot";
          src:url("/fonts/poppins-latin-600-normal.woff2") format("woff2");
          font-weight:600; font-style:normal; font-display:block;
        }
        .moyag-rise__mark{
          position:relative; display:inline-block; line-height:1;
          font-family:"MoyagBoot", ui-sans-serif, -apple-system, "Segoe UI", sans-serif;
          font-weight:600; letter-spacing:-.015em; user-select:none; color:inherit;
        }
        .moyag-rise__l{ display:inline-block; opacity:0; }
        /* g 右上肩品牌缺角:背景色楔形斜切(官方 logo ~34°) */
        .moyag-rise__l5{ position:relative; }
        .moyag-rise__l5::after{
          content:""; position:absolute; width:.12em; height:.26em;
          background:var(--background); border-radius:.03em;
          top:.13em; right:-.02em; transform:rotate(34deg);
        }
        .moyag-rise__dot{
          position:absolute; border-radius:50%; background:currentColor;
          visibility:hidden; opacity:0;
          box-shadow:0 0 0 .05em var(--background); /* 与 g 交界处切出呼吸缝 */
        }

        /* —— loop:逐字上浮淡入→停留→淡出,3s 循环;负延迟错峰,首帧即在动 —— */
        [data-phase="loop"] .moyag-rise__l{ animation:moyagRiseIn 3s infinite; }
        [data-phase="loop"] .moyag-rise__l1{ animation-delay:-3.0s; }
        [data-phase="loop"] .moyag-rise__l2{ animation-delay:-2.9s; }
        [data-phase="loop"] .moyag-rise__l3{ animation-delay:-2.8s; }
        [data-phase="loop"] .moyag-rise__l4{ animation-delay:-2.7s; }
        [data-phase="loop"] .moyag-rise__l5{ animation-delay:-2.6s; }
        @keyframes moyagRiseIn{
          0%{ opacity:0; transform:translateY(.5em); }
          10%{ opacity:1; transform:translateY(-.05em); }
          16%{ transform:translateY(0); }
          72%{ opacity:1; transform:translateY(0); }
          84%{ opacity:0; transform:translateY(0); }
          100%{ opacity:0; transform:translateY(.5em); }
        }
        [data-phase="loop"] .moyag-rise__dot{ animation:moyagDotLoop 3s infinite; animation-delay:-2.42s; }
        @keyframes moyagDotLoop{
          0%{ opacity:0; transform:scale(0); }
          7%{ opacity:1; transform:scale(1.3); }
          13%{ transform:scale(1); }
          72%{ opacity:1; transform:scale(1); }
          84%{ opacity:0; transform:scale(1); }
          100%{ opacity:0; transform:scale(0); }
        }

        /* —— settle:字母定住,圆点回弹落定不再消失 —— */
        [data-phase="settle"] .moyag-rise__l{ animation:none; opacity:1; transform:none; }
        [data-phase="settle"] .moyag-rise__dot{
          animation:moyagDotPop 450ms cubic-bezier(.34,1.56,.64,1) forwards;
        }
        @keyframes moyagDotPop{
          0%{ opacity:0; transform:scale(0); }
          60%{ opacity:1; transform:scale(1.22); }
          100%{ opacity:1; transform:scale(1); }
        }

        /* reduce motion:静态完整字标 */
        @media (prefers-reduced-motion: reduce){
          .moyag-rise__l{ animation:none !important; opacity:1 !important; transform:none !important; }
          .moyag-rise__dot{ animation:none !important; opacity:1 !important; transform:none !important; }
        }
      `}</style>
    </span>
  );
}
