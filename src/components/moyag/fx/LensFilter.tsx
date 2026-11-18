/**
 * LensFilter —— 液态折射滤镜 def(车J;自 views/home.tsx 车G 内联滤镜抽出复用)。
 *
 * 只渲染一个隐藏 <svg><filter>,供别处 `backdrop-filter: url(#id)` 引用。是否真的折射,
 * 由 globals.css 里的 `@supports (backdrop-filter: url("#x"))` gate 决定 —— 仅 Chromium 系
 * 认这条 url() backdrop-filter;Safari/Firefox 前缀实现不认,元素退回原生玻璃,零影响。
 *
 * 关键不变量:
 *  ① def 必须与「引用它的元素」同生共存地留在 DOM 里。一旦引用了 url(#id) 而该 filter 不在 DOM,
 *     Chromium 会把整条 backdrop-filter 判为无效 → 元素连 blur 都丢掉(灵动岛瞬间失去毛玻璃)。
 *     所以本组件由 top-nav 常驻挂载:notch 在哪它就在哪。
 *  ② 用程序化噪声(feTurbulence)而非位图贴图:分辨率无关、跨任意尺寸元素自动平铺,
 *     无需 ResizeObserver / data-URI 重算 / scale=0 兜空图那套脆逻辑(对标车G 首页折射,已线上验证稳)。
 *  纯 def、无 hooks、无副作用:天然 SSR 安全,不引入 hydration 差异。
 */
export function LensFilter({
  id = "moyag-lens",
  scale = 12,
  baseFrequency = "0.008 0.011",
  seed = 11,
}: {
  id?: string;
  scale?: number;
  baseFrequency?: string;
  seed?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      className="pointer-events-none absolute"
      style={{ position: "absolute", width: 0, height: 0 }}
    >
      <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency={baseFrequency} numOctaves={2} seed={seed} result="noise" />
        <feGaussianBlur in="noise" stdDeviation={1.4} result="softNoise" />
        <feDisplacementMap in="SourceGraphic" in2="softNoise" scale={scale} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
