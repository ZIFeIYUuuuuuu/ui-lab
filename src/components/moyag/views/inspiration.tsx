"use client";
// 资料库 hub「灵感库」tab 内嵌视图(10fb762 起恢复左栏第三位入口),与画布②创意库灵感库同宗双入口。
// 2026-08-31 布局改版(老板截图标注拍板,推翻 07-20 版):删副标题;搜索+风格分类 chips 上提进头部与标题对齐;
// 风格灵感网格吃掉全部富余高度;「本土化平台规范」区块整体撤下(平台全量规范仍在画布②创意库「场景规范」tab),
// 底带只剩场景模板货架占满整行;场景卡平台 chip(淘宝/天猫、京东…)升按钮态强化「可点直达」辨识。
// lg 以下回退纵向文档流。
// 同日美化批(老板反馈"拥挤"):间距整体升一档;底部参考区压暗成"参考架"底带(材质分层,非只靠留白),
// 且 lg 高度由钉死 1/4 改为按内容自然高(矮视口不再裁卡,余量全归主角网格);
// chips 一律 wrap 不横滚(Windows 常驻滚动条+切半 chip 是拥挤感主源);网格区内滚动加上下缘感知渐隐。
// 2026-09-01(老板红框标注):①风格区/底带交界加可上下拖拽的分隔条(重新分配两区高度,双击复位,
// localStorage 记忆,仅 lg 分屏态);②风格灵感网格改"动效网格"(codrops .item-wrapper 范式):
// 卡片绝对定位+transform 补间,筛选/搜索/拖分隔条时平滑滑到新位、新卡淡入;hover 满幅预览浮层原样保留。
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import * as Icons from "lucide-react";
import { Sparkles, ArrowUpRight, ChevronLeft, ChevronRight, LayoutGrid, Search, Image as ImageIcon } from "@/components/moyag/icons";
import { useMoyag } from "@/store/moyag";
import { createBlankProject } from "@/components/moyag/blank-project";
import { cn } from "@/lib/utils";
import type { SceneTemplate, PlatformSpec } from "@/lib/platforms";
import { buildScenePlatformPrompt } from "@/lib/platforms";
import { buildInspirationPrompt } from "@/lib/canvas/inspiration-prompt";
import { setPendingCreativeSeed, type CreativeSeed } from "@/lib/canvas/creative-seed";
import { placeStylePreview, type PreviewPlacement } from "@/lib/inspiration-preview";

function Icon({ name, className }: { name: string; className?: string }) {
  const C = (Icons as unknown as Record<string, Icons.LucideIcon>)[name] || Icons.Sparkles;
  return <C className={className} />;
}

const CHIP = (active: boolean) =>
  cn(
    "whitespace-nowrap rounded-full border px-3 py-1 text-xs transition-colors",
    active ? "border-transparent bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"
  );

// 全局 .bg-card 是玻璃拟态(渐变+backdrop-blur),在 hub 的不透明底上"模糊纯色"=零分层,
// 故 hub 域内卡片用实色填充+实边+浅阴影(日夜双值),卡比底亮一档,分层立得住
const CARD =
  "border border-black/[0.06] bg-white shadow-sm dark:border-white/10 dark:bg-[oklch(0.19_0.015_260)]";

// 区块标题=标签态(加字距),与卡标题拉开层级;字阶五档(用户要求整体+1档):27页头/13标签/16卡题/14正文/12元信息
const SECTION_LABEL = "mb-3 flex items-center gap-1.5 text-[13px] font-semibold tracking-[0.08em] text-muted-foreground";

// 货架两缘渐隐要与 hub 底色(resources.tsx)同色,才能"融进桌面"
const FADE_FROM = "from-[#171717] dark:from-[#171717]";

// 底部参考区整条压暗一档成"参考架"底带:与主角区靠材质分层(不再只靠留白),白卡在带上更立体;
// 带内货架的边缘渐隐必须同带色,否则渐隐"融不进"底——由 Shelf 的 fadeFrom 覆写
const BAND_BG = "bg-[#202020] dark:bg-[#202020]";
const BAND_FADE = "from-[#202020] dark:from-[#202020]";

// 过暗的平台品牌色(如抖音 #000000)在暗色主题下会隐形——判为不可用,
// 走与"无 accent"同一条 primary tile 回退(两主题都可读,且与品牌主色一致)
function usableAccent(hex?: string): string | null {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return null;
  const n = parseInt(hex.slice(1), 16);
  const lum = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return lum < 40 ? null : hex;
}

const GENERAL_CAT = "通用";

// 风格灵感(与画布②创意库「灵感库」同源 /api/inspirations):本页主角区的数据
interface StyleItem {
  id: string;
  category: string;
  subCategory: string;
  previewUrl: string;
  promptTemplate: string;
  aspectRatio: string | null;
}
const STYLE_CAT_LABELS: Record<string, string> = { poster: "海报", app: "APP", ip: "IP", ops: "运营", illustration: "插画" };

/**
 * 横向"翻专辑"货架(iPod cover-flow 的克制版):
 * - 靠近容器中心的卡片满幅满亮,离心按距离缩小/降透明(rAF 直写 style,不走 React 状态);
 * - 竖向滚轮转横滚(触控板横滑走原生),滚到两缘放行页面竖滚,不劫持;
 * - snap-proximity 松吸附(mandatory 会跟滚轮打架),悬停出左右箭头,滚动条隐藏;
 * - prefers-reduced-motion 下只保留横滚,不做缩放动效;
 * - compact:底部 1/4 参考区用,收紧上下留白+隐藏进度条(高度预算优先给卡片)。
 */
function Shelf({ label, children, compact, fadeFrom }: { label: string; children: ReactNode; compact?: boolean; fadeFrom?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const fadeLRef = useRef<HTMLDivElement>(null);
  const fadeRRef = useRef<HTMLDivElement>(null);
  const raf = useRef<number | null>(null);
  const reduced = useRef<boolean | null>(null); // 首次调用时惰性探测(layout effect 可能先于 mount effect 跑)
  const wheelAcc = useRef(0); // 滚轮累计器(卡位步进的阈值池)
  const stepTarget = useRef<number | null>(null); // 步进目标锚:平滑动画中连滚不丢步
  // 内容不溢出(单条搜索结果等)时藏箭头/渐隐/进度条,效果层也复位——一张滚不动的卡不该被离心压暗
  const [overflowing, setOverflowing] = useState(false);

  const applyEffects = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced.current === null) reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const max = el.scrollWidth - el.clientWidth;
    setOverflowing(max > 1); // 同值 bail-out,不会渲染循环
    // 进度条(滚动条替身):thumb 宽=视口占比、left=滚动进度——reduced-motion 下也要工作,放在效果守卫之前。
    // 用 px 并给 thumb 16px 下限(极长内容时百分比宽会小到看不见),left 随之上钳防戳出轨道右端
    const thumb = thumbRef.current;
    const track = trackRef.current;
    if (thumb && track && el.scrollWidth > 0) {
      const tw = track.clientWidth;
      const w = Math.max(16, (el.clientWidth / el.scrollWidth) * tw);
      const left = Math.min((el.scrollLeft / el.scrollWidth) * tw, tw - w);
      thumb.style.width = `${w}px`;
      thumb.style.left = `${Math.max(0, left)}px`;
    }
    // 渐隐边缘感知:只在该侧真有隐藏内容时出现(贴左缘不糊第一张卡,贴右缘同理)
    if (fadeLRef.current) fadeLRef.current.style.opacity = el.scrollLeft > 8 ? "1" : "0";
    if (fadeRRef.current) fadeRRef.current.style.opacity = el.scrollLeft < max - 8 ? "1" : "0";
    const cards = Array.from(el.children).filter((c): c is HTMLElement => !!(c as HTMLElement).dataset?.shelfCard);
    if (reduced.current || max <= 1) {
      for (const c of cards) {
        c.style.transform = "";
        c.style.opacity = "";
      }
      return;
    }
    const rect = el.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      const t = Math.min(1, Math.abs(r.left + r.width / 2 - center) / (rect.width * 0.6));
      c.style.transform = `scale(${1 - t * 0.09})`;
      c.style.opacity = String(1 - t * 0.35);
    }
  }, []);

  // 进度条寻址/拖拽:track 两端映射滚动两端(标准滚动条数学);拖拽走 pointer capture,离开轨道也不断。
  // 外部打断者显式失效步进锚(滚轮的方向单调锚依赖这一点识别打断)
  const seekTo = useCallback((clientX: number) => {
    const el = ref.current;
    const track = trackRef.current;
    if (!el || !track) return;
    const r = track.getBoundingClientRect();
    if (r.width <= 0) return;
    stepTarget.current = null;
    const frac = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    el.scrollLeft = frac * (el.scrollWidth - el.clientWidth);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const schedule = () => {
      if (raf.current != null) return;
      raf.current = requestAnimationFrame(() => {
        raf.current = null;
        applyEffects();
      });
    };
    el.addEventListener("scroll", schedule, { passive: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", schedule);
      ro.disconnect();
      if (raf.current != null) cancelAnimationFrame(raf.current);
    };
  }, [applyEffects]);

  // 筛选/搜索改变子集后在 paint 前重算(useLayoutEffect):新卡首帧即目标态,
  // 不会先画一帧满大小再缩下去(闪缩)。
  // overflowing 必须进 deps:false→true 翻转的那次渲染 children 引用没变、track 才刚挂载,
  // 不重跑一次 thumb 就停在 width:auto 不可见(审查实锤:点分类再点全部,轨道空白);
  // applyEffects 内 setOverflowing 同值 bail-out,不会成环
  useLayoutEffect(() => {
    applyEffects();
  }, [applyEffects, children, overflowing]);

  // 竖轮=卡位步进(iPod 点拨轮:一格翻一张卡,快甩连翻)。前一版把 deltaY 直写 scrollLeft,
  // 实机证伪:一格≈100px < 半卡距,snap-proximity 吸附把小位移弹回原卡中心,净位移≈0="滚不动"。
  // 步进整卡距后吸附反成帮手(落点即卡心)。preventDefault 需非 passive,手挂原生监听。
  // 取舍:光标停在货架上时竖滚被接管,想竖滚页面把光标移出货架即可
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // 触控板横滑走原生
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      // deltaMode 归一化:Firefox 行模式(1)每格≈±3 行、页模式(2)整页,不换算成像素会"爬行"
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
      const dy = e.deltaY * unit;
      // 两缘放行(1px 容差防缩放页/snap 落点 0.x 吃格):滚不动的方向让页面接管。
      // 判定用"意图终点"(stepTarget)而非动画中间值:目标已钳在缘上时,末段动画未落地的 1-2 格
      // 不该进入既不推货架也不放行页面的死区
      const pos = stepTarget.current ?? el.scrollLeft;
      if ((dy < 0 && pos <= 1) || (dy > 0 && pos >= max - 1)) return;
      e.preventDefault();
      // 方向反转即清残留:子阈值累计不清会吞掉一整格反向意图(+59 后 -100 → -41 不触发)
      if (wheelAcc.current !== 0 && Math.sign(dy) !== Math.sign(wheelAcc.current)) wheelAcc.current = 0;
      // 累计到阈值才步进:物理滚轮一格(Chrome±100)必触发;Firefox 行模式一格仅 48px,阈值降 40 保证一格一步
      wheelAcc.current += dy;
      const threshold = e.deltaMode !== 0 ? 40 : 60;
      if (Math.abs(wheelAcc.current) < threshold) return;
      const dir = wheelAcc.current > 0 ? 1 : -1;
      const steps = Math.max(1, Math.floor(Math.abs(wheelAcc.current) / 100)); // 快甩多格
      wheelAcc.current = 0;
      const first = el.querySelector<HTMLElement>("[data-shelf-card]");
      const pitch = first ? first.offsetWidth + 12 : 280; // gap-3=12px
      // 步进锚用"方向单调"而非距离守卫:距离阈值(1.5*pitch)恒小于快甩步长(steps*pitch),
      // 数学上无法既容纳快甩又识别打断(审查仿真:快甩时目标被弹回原地抖动)。
      // 已知打断者(拖进度条/点箭头)显式置 null 重锚;滚动方向上锚永不回退,反向滚立即以现值起步
      const prev = stepTarget.current;
      const base = prev == null ? el.scrollLeft : dir > 0 ? Math.max(el.scrollLeft, prev) : Math.min(el.scrollLeft, prev);
      const target = Math.max(0, Math.min(max, base + dir * pitch * steps));
      stepTarget.current = target;
      el.scrollTo({ left: target, behavior: reduced.current ? "auto" : "smooth" });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const nudge = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    stepTarget.current = null; // 箭头=外部打断者,失效滚轮步进锚
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: reduced.current ? "auto" : "smooth" });
  };
  // pointer-events 跟随可见性:触屏无 hover,箭头永远隐形却可点会拦住卡片点击
  const ARROW =
    "pointer-events-none absolute top-1/2 z-10 grid size-8 -translate-y-1/2 place-items-center rounded-full border border-border bg-card text-muted-foreground opacity-0 shadow-lg transition-opacity hover:text-foreground group-hover/shelf:pointer-events-auto group-hover/shelf:opacity-100";

  return (
    <div>
      <div className="group/shelf relative">
        <div
          ref={ref}
          role="region"
          aria-label={label}
          className={cn(
            "flex snap-x snap-proximity gap-3 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            compact ? "py-2" : "py-3"
          )}
        >
          {children}
        </div>
        {overflowing && (
          <>
            {/* 渐隐加宽+边缘感知:opacity 由 applyEffects 直写,只在该侧真有隐藏内容时出现 */}
            <div ref={fadeLRef} aria-hidden className={cn("pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r to-transparent transition-opacity duration-200 md:w-14", fadeFrom || FADE_FROM)} />
            <div ref={fadeRRef} aria-hidden className={cn("pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l to-transparent transition-opacity duration-200 md:w-14", fadeFrom || FADE_FROM)} />
            <button type="button" aria-label={`${label}:向左滚动`} onClick={() => nudge(-1)} className={cn(ARROW, "left-1")}>
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" aria-label={`${label}:向右滚动`} onClick={() => nudge(1)} className={cn(ARROW, "right-1")}>
              <ChevronRight className="size-4" />
            </button>
          </>
        )}
      </div>
      {/* 进度条:居中短轨(播放器式,比满宽细线更精致),点击寻址+按住拖拽;hover 微增高给"可操作"暗示。
          compact 货架砍掉——1/4 参考区的高度预算全给卡片,滚动靠滚轮/箭头/渐隐感知 */}
      {overflowing && !compact && (
        <div className="mt-2 flex justify-center">
          <div
            ref={trackRef}
            aria-hidden
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              seekTo(e.clientX);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) seekTo(e.clientX);
            }}
            className="group/track relative h-1 w-44 cursor-pointer touch-none rounded-full bg-foreground/[0.08] transition-all duration-150 hover:h-1.5 sm:w-56"
          >
            <div ref={thumbRef} className="absolute inset-y-0 rounded-full bg-foreground/30 transition-colors group-hover/track:bg-foreground/55" />
          </div>
        </div>
      )}
    </div>
  );
}

/** 货架卡位:定宽+吸附中心。transform/opacity 由 Shelf 的 rAF 逐帧直写——
 * 刻意不挂 CSS transition(过渡会把逐帧目标做低通平滑,缩放滞后滚动约 200ms 发飘) */
function ShelfSlot({ width, children }: { width: string; children: ReactNode }) {
  return (
    <div data-shelf-card="1" className={cn("shrink-0 snap-center", width)}>
      {children}
    </div>
  );
}

// 风格网格「随滚动联动」运动(09-01 换掉 idle 浮动,改 codrops on-scroll 范式,仿 AI 对话框 skill 滚动感):
// 每卡的缩放/透明由它在滚动视口内的位置实时决定(见 syncGridFades 内 rAF 直写)——中段卡满幅满亮,
// 贴上下缘的卡渐小渐淡,滚动时连续联动。hover 该卡即冻结满态(scale1/opacity1,!important 压过 rAF 内联)
// =「悬停停止运动」;prefers-reduced-motion 整体关。缩放放在内层 .scell,外层 wrapper 的 translate 专管定位。
const SCROLL_FX_STYLE = `
.scell:hover { transform: scale(1) !important; opacity: 1 !important; }
@media (prefers-reduced-motion: reduce) { .scell { transform: none !important; opacity: 1 !important; } }
`;

// aspectRatio 字段是 CSS 语法 "W / H"(如 "9 / 16"),解析成 w/h 数值供 masonry 按真实比例定高;缺省当正方
function parseAspect(a: string | null): number {
  if (!a) return 1;
  const [w, h] = a.split("/").map((n) => parseFloat(n));
  return w > 0 && h > 0 ? w / h : 1;
}

/** 动效网格卡位(09-01,参照老板给的 codrops 式 .item-wrapper 范式):绝对定位包装,
 * transform/width 变更走 CSS 补间——筛选/搜索/拖分隔条时卡片平滑「滑」到新位而非瞬时重排;
 * 挂载帧 0→强制 reflow→1 淡入(同帧直设会被合并,不出过渡)。
 * 内层 .scell 承随滚动联动的缩放/透明(rAF 直写、无 transition 防滚动滞后);data-cy=卡中心在滚动内容里的 Y,
 * 供 rAF 免 gBCR 直接算位置。卡自己的 hover 抬升与满幅预览浮层完全不经这里,一行未动 */
function StyleCell({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.opacity = "0";
    void el.getBoundingClientRect();
    el.style.opacity = "1";
  }, []);
  return (
    <div
      ref={ref}
      className="absolute left-0 top-0 transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
      style={{ transform: `translate(${x}px, ${y}px)`, width: w, height: h }}
    >
      <div data-scell data-cy={y + h / 2} className="scell h-full w-full origin-center will-change-[transform,opacity]">
        {children}
      </div>
    </div>
  );
}

export function InspirationView() {
  const go = useMoyag((s) => s.go);
  const [scenes, setScenes] = useState<SceneTemplate[]>([]);
  const [platforms, setPlatforms] = useState<PlatformSpec[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [cat, setCat] = useState("全部");
  const [q, setQ] = useState("");
  const [styles, setStyles] = useState<StyleItem[]>([]);
  const [stylesLoaded, setStylesLoaded] = useState(false);
  const [styleCat, setStyleCat] = useState("全部");
  const [brokenStyles, setBrokenStyles] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    fetch("/api/inspiration")
      .then(async (r) => { if (!r.ok) return; const d = await r.json(); setScenes(d.scenes || []); setPlatforms(d.platforms || []); })
      .catch(() => {})
      .finally(() => setLoaded(true));
    // 风格灵感与场景/平台相互独立,并行拉;失败静默(主角区显示空态,不影响底部参考区)
    fetch("/api/inspirations")
      .then(async (r) => { if (!r.ok) return; const d = await r.json(); setStyles((d.items || []) as StyleItem[]); })
      .catch(() => {})
      .finally(() => setStylesLoaded(true));
  }, []);

  // brief 表单页已删(2026-07-19):「一点即开始」退化为直建空项目进画布,prompt 预填随旧流程退役;ref 防连点
  const creatingRef = useRef(false);
  // seed 只在「确定要导航进画布」时写(createBlankProject 成功回调内)——失败路径(匿名未登录/建项目
  // 报错不调回调)天然不留痕;且写在 creatingRef 闸之后,连点第二张卡不会把第一张的 seed 覆盖错位。
  const startBlank = (seed: CreativeSeed | null = null) => {
    if (creatingRef.current) return;
    creatingRef.current = true;
    void createBlankProject("canvas", (id) => {
      if (seed) setPendingCreativeSeed(seed);
      go("canvas", id);
    }).finally(() => { creatingRef.current = false; });
  };
  const pickScene = (s: SceneTemplate) =>
    startBlank({ prompt: s.prompt, ref: { kind: "scene", title: s.name, category: "场景模板" } });
  const pickScenePlatform = (s: SceneTemplate, p: PlatformSpec) =>
    startBlank({ prompt: buildScenePlatformPrompt(s, p), ref: { kind: "scene", title: `${s.name} · ${p.name}`, category: "场景模板" } });
  // ── 风格卡悬停预览浮层(纯 hover 增强) ────────────────────────────────
  // 单例:一份状态托当前预览的风格+锚点 rect(89 张卡不各挂一个浮层)。触屏/键盘不依赖它——
  // 触屏 tap 与键盘 Enter 都走整卡 onClick 直接应用;仅 hover+精确指针设备弹浮层。
  const [preview, setPreview] = useState<{ style: StyleItem; anchor: DOMRect } | null>(null);
  const previewEnterTimer = useRef<number | null>(null);
  const previewLeaveTimer = useRef<number | null>(null);
  const canHover = useRef<boolean | null>(null);
  const cancelPreviewOpen = () => {
    if (previewEnterTimer.current != null) { window.clearTimeout(previewEnterTimer.current); previewEnterTimer.current = null; }
  };
  const cancelPreviewClose = () => {
    if (previewLeaveTimer.current != null) { window.clearTimeout(previewLeaveTimer.current); previewLeaveTimer.current = null; }
  };
  const schedulePreviewClose = () => {
    cancelPreviewClose();
    previewLeaveTimer.current = window.setTimeout(() => { previewLeaveTimer.current = null; setPreview(null); }, 150);
  };
  const closePreviewNow = () => { cancelPreviewOpen(); cancelPreviewClose(); setPreview(null); };
  const onStyleCardEnter = (s: StyleItem, el: HTMLElement) => {
    if (canHover.current === null) canHover.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover.current) return;
    cancelPreviewClose();
    cancelPreviewOpen();
    // rect 在「弹出当刻」量,不在 enter 当刻——躲开 250ms intent 延迟期内的滚动(否则浮层按旧坐标错位)。
    // el 是真实 DOM 节点引用,闭包持有安全;若期间卡被筛掉 unmount,下方筛选 effect 兜底关闭。
    // 09-01 动效网格后锚点改按布局引擎「终态」坐标合成:筛选后 500ms 补间飞行中 hover,量 DOM 只能
    // 拿到半路帧(gBCR 含 transform 插值),浮层会错位挂死;终态坐标 = 网格容器 rect + 自算 x/y。
    // 闭包引用的 filteredStyles/gridCols 等在本函数下方声明,定时器触发时早已初始化(仅执行期取值)
    previewEnterTimer.current = window.setTimeout(() => {
      previewEnterTimer.current = null;
      const inner = gridInnerRef.current;
      const i = filteredStyles.indexOf(s);
      const c = gridCells[i];
      if (inner && i >= 0 && c) {
        const r = inner.getBoundingClientRect();
        setPreview({ style: s, anchor: new DOMRect(r.left + c.x, r.top + c.y, c.w, c.h) });
      } else {
        setPreview({ style: s, anchor: el.getBoundingClientRect() }); // 网格外/未测宽兜底:照旧量 DOM
      }
    }, 250);
  };
  const onStyleCardLeave = () => { cancelPreviewOpen(); schedulePreviewClose(); };
  // 浮层开着时:滚动(capture 抓内层网格)/缩放/Esc 立即关——fixed 浮层锚点会随卡滚动错位
  useEffect(() => {
    if (!preview) return;
    const close = () => {
      if (previewEnterTimer.current != null) { window.clearTimeout(previewEnterTimer.current); previewEnterTimer.current = null; }
      if (previewLeaveTimer.current != null) { window.clearTimeout(previewLeaveTimer.current); previewLeaveTimer.current = null; }
      setPreview(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [preview]);
  // 卸载清计时器(导航离开页面后不再向已卸载组件 setState)
  useEffect(() => () => {
    if (previewEnterTimer.current != null) window.clearTimeout(previewEnterTimer.current);
    if (previewLeaveTimer.current != null) window.clearTimeout(previewLeaveTimer.current);
  }, []);

  // 风格卡=灵感库条目:点击带该风格 prompt+引用卡直达画布(逐字对齐画布②创意库灵感库详情的
  // 「直接应用」——同 buildInspirationPrompt(无产品参数即 promptTemplate.trim())、同 kind:"inspiration"、
  // 同缩略图;kind 必用白名单内的 "inspiration",服务端 sanitizeCreativeRefMeta 会丢弃未知 kind)
  const pickStyle = (s: StyleItem) => {
    closePreviewNow(); // 250ms 内 hover→点击:清掉未决弹出/已开浮层,别在导航前闪一下;失败不导航也不留残影
    if (!s.promptTemplate.trim()) return; // 空 prompt 不落空白画布(逐字同构画布② applyWithHint 的兜底)
    startBlank({
      prompt: buildInspirationPrompt(s.promptTemplate, {}),
      ref: { kind: "inspiration", title: s.subCategory, category: STYLE_CAT_LABELS[s.category] || s.category, thumbUrl: s.previewUrl },
    });
  };

  // 场景自身无类别字段:由其目标平台的 category 派生(数据驱动);
  // 无平台的场景(品牌视觉系统/包装设计)归「通用」,防止被任意筛选吞掉
  const platById = useMemo(() => new Map(platforms.map((p) => [p.id, p])), [platforms]);
  const cats = useMemo(() => {
    const set = new Set<string>();
    let hasGeneral = false;
    for (const s of scenes) {
      if (s.platforms.length === 0) hasGeneral = true;
      for (const id of s.platforms) {
        const c = platById.get(id)?.category;
        if (c) set.add(c);
      }
    }
    return ["全部", ...Array.from(set), ...(hasGeneral ? [GENERAL_CAT] : [])];
  }, [scenes, platById]);

  // 搜索:一个框同时筛两个区(场景=名/描述/交付物/平台名;风格=类目/子类/提示词)
  const query = q.trim().toLowerCase();
  const filtered = useMemo(() => {
    const byCat =
      cat === "全部"
        ? scenes
        : cat === GENERAL_CAT
          ? scenes.filter((s) => s.platforms.length === 0)
          : scenes.filter((s) => s.platforms.some((id) => platById.get(id)?.category === cat));
    if (!query) return byCat;
    return byCat.filter((s) =>
      (s.name + s.desc + s.deliverables.join("") + s.platforms.map((id) => platById.get(id)?.name || "").join(""))
        .toLowerCase()
        .includes(query)
    );
  }, [scenes, cat, query, platById]);
  const styleCats = useMemo(() => ["全部", ...Array.from(new Set(styles.map((s) => s.category)))], [styles]);
  const filteredStyles = useMemo(() => {
    let list = styleCat === "全部" ? styles : styles.filter((s) => s.category === styleCat);
    if (query) {
      list = list.filter((s) =>
        ((STYLE_CAT_LABELS[s.category] || s.category) + s.subCategory + s.promptTemplate).toLowerCase().includes(query)
      );
    }
    return list.filter((s) => !brokenStyles.has(s.id));
  }, [styles, styleCat, query, brokenStyles]);

  // 风格网格区内竖滚的上下缘渐隐:与 Shelf 左右缘同一交互语言,只在该侧真有隐藏内容时出现——
  // 被视口裁切的半行卡从"塞不下"读成"往下还有"。rAF 直写 opacity 不走 React 状态;
  // 网格是条件渲染(加载/空态时不存在),hasStyles 翻转时重挂监听
  const gridRef = useRef<HTMLDivElement>(null);
  const gridFadeT = useRef<HTMLDivElement>(null);
  const gridFadeB = useRef<HTMLDivElement>(null);
  const gridRaf = useRef<number | null>(null);
  const gridReduced = useRef<boolean | null>(null); // 惰性探测 prefers-reduced-motion(每帧调用,缓存)
  const autoPaused = useRef(false); // 鼠标移入网格即暂停自动滚动(=悬停停止运动),移出恢复
  const syncGridFades = useCallback(() => {
    const el = gridRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (gridFadeT.current) gridFadeT.current.style.opacity = max > 1 && el.scrollTop > 8 ? "1" : "0";
    if (gridFadeB.current) gridFadeB.current.style.opacity = max > 1 && el.scrollTop < max - 8 ? "1" : "0";
    // 随滚动联动:按每卡中心在视口内的位置直写缩放/透明——中段满态,贴上下缘渐小渐淡(仿 skill 滚动)。
    // 免 gBCR:卡中心内容坐标存 data-cy,减 scrollTop 即视口内 Y;rAF 直写、无 transition 防滞后。
    // hover 冻结靠 .scell:hover 的 !important(压过这里的内联),故此循环不必特判 hover
    const inner = gridInnerRef.current;
    if (!inner) return;
    if (gridReduced.current === null) gridReduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vh = el.clientHeight;
    const fadeZone = vh * 0.28; // 上下各约 28% 视口高为渐隐带,中段全满(贴 skill 列表观感)
    for (const c of inner.querySelectorAll<HTMLElement>("[data-scell]")) {
      if (gridReduced.current) { c.style.transform = ""; c.style.opacity = ""; continue; }
      const cyv = parseFloat(c.dataset.cy || "0") - el.scrollTop; // 卡中心在视口内的 Y
      const edge = Math.min(cyv, vh - cyv); // 到最近上/下缘的距离(缘上=0,居中=vh/2)
      const f = Math.max(0, Math.min(1, edge / fadeZone)); // 0=缘、1=进入中段
      c.style.transform = `scale(${(0.92 + 0.08 * f).toFixed(3)})`;
      c.style.opacity = (0.3 + 0.7 * f).toFixed(3);
    }
  }, []);
  const hasStyles = filteredStyles.length > 0;
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const schedule = () => {
      if (gridRaf.current != null) return;
      gridRaf.current = requestAnimationFrame(() => {
        gridRaf.current = null;
        syncGridFades();
      });
    };
    el.addEventListener("scroll", schedule, { passive: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", schedule);
      ro.disconnect();
      // 必须连 ref 一起清零:gridRaf 挂在常驻组件上而网格条件渲染,只 cancel 不清零的话,
      // 僵尸 id 会把重挂后的 schedule 永久短路(那条重置 ref 的回调已被 cancel,无人再清)
      if (gridRaf.current != null) {
        cancelAnimationFrame(gridRaf.current);
        gridRaf.current = null;
      }
    };
  }, [syncGridFades, hasStyles]);
  // ── 自动滚动(codrops on-scroll 的"自动"版):每帧微推 scrollTop,到底/到顶乒乓折返(无缝、免内容复制)。
  // 直接改 scrollTop 会触发上面的 scroll 监听→syncGridFades 重算缩放/透明,故联动动效自动跟上,无需额外接线。
  // autoPaused=鼠标在网格内时为真(悬停即停);reduced-motion 不自动滚。
  useEffect(() => {
    const el = gridRef.current;
    if (!el || !hasStyles) return;
    if (gridReduced.current === null) gridReduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (gridReduced.current) return;
    let dir = 1, raf = 0, pos = el.scrollTop;
    const SPEED = 0.5; // px/帧,~30px/s 的克制漂移
    const tick = () => {
      raf = requestAnimationFrame(tick);
      // pos 作累加源(不读回 scrollTop):防子像素取整把 <1px 的步进抹平导致停滞;暂停时同步用户手动滚位
      if (autoPaused.current) { pos = el.scrollTop; return; }
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 1) return;
      pos += dir * SPEED;
      if (pos >= max) { pos = max; dir = -1; } else if (pos <= 0) { pos = 0; dir = 1; }
      el.scrollTop = pos;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasStyles]);
  // ── 风格网格布局引擎(09-01 动效改版):不再用 CSS grid,自算列数/坐标喂给 StyleCell 的
  // transform 补间(在默认根字号 16px 下与原 repeat(auto-fill,minmax(11.5rem,1fr)) gap-4 逐列等价;
  // transform 只能吃 px,故常量硬编 px——用户改浏览器默认字号时不再跟随缩放,prod 锁默认字号故无感)。
  // 宽度经 ResizeObserver 入 state:窗口/分隔条改宽时整版卡片平滑重排
  const gridInnerRef = useRef<HTMLDivElement>(null);
  const [gridW, setGridW] = useState(0);
  useEffect(() => {
    const el = gridInnerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => setGridW(entries[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasStyles]);
  const GRID_GAP = 16; // gap-4
  const gridCols = Math.max(1, Math.floor((gridW + GRID_GAP) / (184 + GRID_GAP))); // 184px=11.5rem 最小卡宽
  const gridItemW = gridW > 0 ? (gridW - (gridCols - 1) * GRID_GAP) / gridCols : 0;
  // 错落有致 masonry:按每卡真实纵横比(aspectRatio "W / H")定高,最短列优先落位(Pinterest 式)。
  // 每卡拿到自己的 {x,y,w,h}——渲染 StyleCell 与 hover 预览锚点复用,不再假设等高行
  const { cells: gridCells, height: gridH } = useMemo(() => {
    if (!(gridItemW > 0) || filteredStyles.length === 0) return { cells: [] as { x: number; y: number; w: number; h: number }[], height: 0 };
    const colH = new Array(gridCols).fill(0);
    const cells = filteredStyles.map((s) => {
      const h = Math.max(120, Math.round(gridItemW / parseAspect(s.aspectRatio))); // 真实比例定高,下限 120 防极端窄条
      let ci = 0;
      for (let k = 1; k < gridCols; k++) if (colH[k] < colH[ci]) ci = k; // 最短列
      const cell = { x: ci * (gridItemW + GRID_GAP), y: colH[ci], w: gridItemW, h };
      colH[ci] += h + GRID_GAP;
      return cell;
    });
    return { cells, height: Math.max(0, Math.max(...colH) - GRID_GAP) };
  }, [filteredStyles, gridCols, gridItemW]);
  // 筛选/加载只改内容高度不改盒尺寸,ResizeObserver 不触发——paint 前直接重算(防旧 opacity 闪帧);
  // gridH 进 deps:动效网格的内容高由它决定(列数变化同样只改内容高)
  useLayoutEffect(() => {
    syncGridFades();
  }, [syncGridFades, filteredStyles, gridH]);
  // ── 分区分隔条(09-01,老板红框标注):lg 分屏下两分区交界可上下拖拽,重新分配
  // 「风格灵感区 / 场景模板底带」的高度;双击复位默认,选择记忆 localStorage(读写都容错,
  // 挂载后再读避免 SSR/hydration 不一致)。<lg 是整页文档流无分屏,分隔条不渲染
  const rootRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLElement>(null);
  const [bandH, setBandH] = useState<number | null>(null);
  const splitDrag = useRef<{ y: number; h: number; last: number; moved: boolean } | null>(null);
  // 拖拽收手时置真:两次快速微拖会凑成一次 dblclick(pointer capture 把每次 up 都补一个 click),
  // 若不拦,onDoubleClick 会把刚拖好的高度清空。仅"真拖过"才拦,纯双击复位照常放行
  const dragMoved = useRef(false);
  // bandH 只在 lg 分屏态生效:桌面拖过后把窗口缩到 <lg,底带必须回自然高(文档流布局没有"分配"概念)
  const [isLg, setIsLg] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsLg(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  // 记忆恢复用 useLayoutEffect:hydration 后、paint 前落位,不闪"自然高→记忆高"那一帧
  useLayoutEffect(() => {
    try {
      const v = Number(localStorage.getItem("moyag:insp:bandH"));
      if (Number.isFinite(v) && v > 0) setBandH(v);
    } catch {}
  }, []);
  // 持久化只在拖拽收手/复位时写一次(pointermove 每帧同步写 localStorage 会与重排叠加掉帧)
  const persistBandH = (v: number | null) => {
    try {
      if (v == null) localStorage.removeItem("moyag:insp:bandH");
      else localStorage.setItem("moyag:insp:bandH", String(Math.round(v)));
    } catch {}
  };
  const clampBandH = (v: number) => {
    // 下限 48=底带只剩标题行;上限=场景模板全部卡片完全展示的高度(scrollHeight)
    const maxH = Math.max(48, bandRef.current?.scrollHeight ?? (window.innerHeight - 200));
    return Math.max(48, Math.min(maxH, Math.round(v)));
  };
  // 筛选/搜索/图片摘除令 filteredStyles 收缩时:被预览的卡若已不在列表(React 不补发 mouseleave),
  // 浮层会成孤儿(鼠标不再进别的卡就永远关不掉)→ 主动关闭
  useEffect(() => {
    if (preview && !filteredStyles.some((s) => s.id === preview.style.id)) closePreviewNow();
  }, [filteredStyles, preview]);

  return (
    // lg+:视口分割工作台(页面不滚,风格区内滚,3/4 : 1/4);lg 下回退纵向文档流整页滚
    <div ref={rootRef} className="moyag-scroll flex-1 animate-fade-in overflow-y-auto bg-[#171717] dark:bg-[#171717] lg:flex lg:min-h-0 lg:flex-col lg:overflow-hidden">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pt-3 pb-4 md:px-8">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight md:text-[27px]">灵感库</h1>
        </div>
        {/* 搜索+风格分类 chips 同组居右、与标题对齐(08-31 标注:副标题撤掉,这组整体上提);
            chips 从风格区标题行迁来,wrap 不横滚的约定不变 */}
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="搜索场景与风格"
              placeholder="搜索场景、风格…"
              className={cn(CARD, "h-10 w-full rounded-full pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-primary/50")}
            />
          </div>
          {styleCats.length > 2 && (
            <div className="flex flex-wrap gap-1.5 sm:justify-end">
              {styleCats.map((c) => (
                <button key={c} type="button" onClick={() => setStyleCat(c)} className={CHIP(styleCat === c)}>
                  {c === "全部" ? "全部" : STYLE_CAT_LABELS[c] || c}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 风格灵感(主角区,lg 吃满底带以外的全部高度):多行网格铺开+区内竖滚,89 个风格一屏尽览数十个 */}
      {/* lg:min-h-48=极矮窗口的兜底顺序:主角网格先保住约一行卡的身位,放不下时让底带(参考区)最后被裁 */}
      <section className="flex min-h-0 flex-col px-4 pb-6 md:px-8 lg:min-h-48 lg:flex-1 lg:pb-4">
        {/* 分类 chips 已上提进页头(08-31),本行只剩计数标题 */}
        <h2 className={cn(SECTION_LABEL, "shrink-0")}>
          风格灵感
          <span className="font-normal tracking-normal">· {filteredStyles.length} 个风格</span>
        </h2>
        {filteredStyles.length === 0 ? (
          <div className="grid flex-1 place-items-center py-10 text-xs text-muted-foreground">
            {styles.length === 0
              ? (stylesLoaded ? "暂时拉不到风格灵感，请刷新重试" : "正在加载风格灵感…")
              : `没有匹配${query ? `「${q.trim()}」` : "当前筛选"}的风格`}
          </div>
        ) : (
          <div className="relative min-h-0 flex-1">
            <div
              ref={gridRef}
              onMouseEnter={() => { autoPaused.current = true; }}
              onMouseLeave={() => { autoPaused.current = false; }}
              className="moyag-scroll h-full overflow-y-auto pr-1 [scrollbar-gutter:stable]"
            >
              {/* 动效网格:relative 容器高度自算,卡位绝对定位靠 transform 落座(见 StyleCell);
                  首帧等 gridW 量出才挂卡,挂上即在正确位(不会从左上角飞入)。
                  gridW=0 首帧不撑高度:否则按 1 列算出约 2 万 px 假高,先撑出滚动条再回弹(闪一下) */}
              <div ref={gridInnerRef} className="relative my-1" style={{ height: gridW > 0 ? gridH : undefined }}>
                <style>{SCROLL_FX_STYLE}</style>
                {gridW > 0 && filteredStyles.map((s, i) => {
                  const c = gridCells[i];
                  if (!c) return null;
                  return (
                  <StyleCell key={s.id} x={c.x} y={c.y} w={c.w} h={c.h}>
                    <button
                      onClick={() => pickStyle(s)}
                      onMouseEnter={(e) => onStyleCardEnter(s, e.currentTarget)}
                      onMouseLeave={onStyleCardLeave}
                      title={`用「${s.subCategory}」风格开始创作`}
                      // 参照 codrops .item-img 的软浮阴影(0 10px 50px -10px rgba(0,0,0,.2)):静止即"抬起悬浮"观感,强化 idle 动效
                      className={cn(CARD, "group relative block h-full w-full overflow-hidden rounded-2xl text-left shadow-[0_10px_50px_-10px_rgba(0,0,0,0.2)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-xl motion-reduce:transform-none motion-reduce:transition-none")}
                    >
                      <img
                        src={s.previewUrl}
                        alt={s.subCategory}
                        loading="lazy"
                        className="h-full w-full object-cover"
                        onError={() => setBrokenStyles((prev) => new Set(prev).add(s.id))}
                      />
                      <ArrowUpRight className="absolute right-2.5 top-2.5 size-4 text-white opacity-0 drop-shadow transition-opacity duration-200 group-hover:opacity-100" />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2.5">
                        <div className="truncate text-xs font-medium text-white">{s.subCategory}</div>
                        <div className="text-[11px] text-gray-300">{STYLE_CAT_LABELS[s.category] || s.category}</div>
                      </div>
                    </button>
                  </StyleCell>
                  );
                })}
              </div>
            </div>
            {/* 区内滚动的上下缘感知渐隐(货架左右缘的同语言):被裁切的半行卡读成"往下还有",
                贴顶/贴底时对应侧自动熄灭,首行末行永远看得全 */}
            <div ref={gridFadeT} aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-0 hidden h-8 bg-gradient-to-b to-transparent opacity-0 transition-opacity duration-200 lg:block", FADE_FROM)} />
            <div ref={gridFadeB} aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-0 hidden h-12 bg-gradient-to-t to-transparent opacity-0 transition-opacity duration-200 lg:block", FADE_FROM)} />
          </div>
        )}
      </section>

      {/* 分区分隔条(09-01 老板红框标注):按住上下拖=重新分配风格灵感/场景模板的高度,
          往下拖底带收起、风格区多看几行;双击复位。命中区比可视胶囊大,拖起来不用瞄 */}
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="拖拽调节风格灵感与场景模板分区高度,双击复位"
        title="上下拖拽调节分区高度 · 双击复位"
        onPointerDown={(e) => {
          const h = bandRef.current?.getBoundingClientRect().height ?? 0;
          splitDrag.current = { y: e.clientY, h, last: h, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = splitDrag.current;
          if (!d) return;
          if (Math.abs(e.clientY - d.y) > 3) d.moved = true; // 超阈值才算"真拖过"(dblclick 拦截依据)
          // 拖拽中只改 state(每帧同步写 localStorage 会与重排叠加掉帧);持久化留到收手时一次落盘
          const next = clampBandH(d.h + (d.y - e.clientY));
          d.last = next;
          setBandH(next);
        }}
        onPointerUp={() => {
          const d = splitDrag.current;
          if (d) { dragMoved.current = d.moved; if (d.moved) persistBandH(d.last); }
          splitDrag.current = null;
        }}
        onPointerCancel={() => { splitDrag.current = null; }}
        // 拖拽中跨 lg 断点致分隔条 display:none 会丢 capture 但不发 up/cancel——补此钩防 splitDrag 卡死残留
        onLostPointerCapture={() => { splitDrag.current = null; }}
        onDoubleClick={() => {
          if (dragMoved.current) { dragMoved.current = false; return; } // 微拖凑成的假双击:吞掉,不复位
          setBandH(null);
          persistBandH(null);
        }}
        className="group/split relative z-10 hidden h-2 shrink-0 cursor-row-resize touch-none select-none lg:block"
      >
        <div className="absolute inset-x-0 -inset-y-1.5" />
        <div className="absolute left-1/2 top-1/2 h-1 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/15 transition-colors duration-150 group-hover/split:bg-foreground/40" />
      </div>

      {/* 参考区:压暗一档的"参考架"底带,与主角区靠材质分层;08-31 起平台规范区撤下,场景模板货架独占整行
          (货架可视卡位约翻倍,截断更少)。lg 高度=内容自然高(shrink-0),余量全归主角网格(它才是唯一滚动区);
          拖过分隔条后高度改钉 bandH(overflow 裁掉放不下的部分),双击分隔条回到自然高 */}
      {/* height 每次渲染经 clampBandH 派生钳制:大屏拖高的记忆值换到小屏重开时按当前视口收窄,
          不至于底带吃掉整个视口(拖拽/断点切换都会触发重渲染,故常见路径均现算现钳) */}
      <section ref={bandRef} style={isLg && bandH != null ? { height: clampBandH(bandH), overflow: "hidden" } : undefined} className={cn(BAND_BG, "shrink-0 border-t border-black/[0.05] px-4 pb-6 pt-4 md:px-8 lg:pb-4 dark:border-white/[0.07]")}>
        {/* 场景模板(紧凑) */}
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
            <h2 className={cn(SECTION_LABEL, "mb-0")}>
              场景模板
              <span className="font-normal tracking-normal">· {filtered.length} 个场景</span>
            </h2>
            {cats.length > 2 && (
              <div className="flex flex-wrap gap-1.5">
                {cats.map((c) => (
                  <button key={c} type="button" onClick={() => setCat(c)} className={CHIP(cat === c)}>
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>
          {!loaded && scenes.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">正在加载场景…</div>
          ) : filtered.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">
              {scenes.length === 0 ? "暂时拉不到场景模板，请刷新重试" : `没有匹配${query ? `「${q.trim()}」` : "当前筛选"}的场景`}
            </div>
          ) : (
            <Shelf label="场景模板货架" compact fadeFrom={BAND_FADE}>
              {filtered.map((s) => {
                const accent = usableAccent(platById.get(s.platforms[0])?.accent);
                return (
                  <ShelfSlot key={s.id} width="w-52">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => pickScene(s)}
                      onKeyDown={(e) => {
                        // 只响应卡壳自身的键盘激活;平台 chip(子按钮)的 Enter/Space 交给它自己,别劫持
                        if (e.target !== e.currentTarget) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          pickScene(s);
                        }
                      }}
                      title={`用「${s.name}」开始创作`}
                      // Tab 聚焦离屏卡时浏览器只滚到边缘(落在压暗区),补一脚居中让焦点卡满幅满亮
                      onFocus={(e) => e.currentTarget.closest("[data-shelf-card]")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" })}
                      className={cn(
                        CARD,
                        "group relative flex h-full w-full cursor-pointer flex-col rounded-2xl p-3 text-left transition-[border-color,box-shadow] duration-200 hover:border-primary/60 hover:shadow-lg"
                      )}
                    >
                      {/* 常驻淡显(hover 提亮):告诉用户这是"一点就开始"的入口,而非纯浏览条目 */}
                      <ArrowUpRight className="absolute right-3 top-3 size-4 text-[#E87D70] opacity-35 transition-opacity duration-200 group-hover:opacity-100" />
                      <div className="flex items-center gap-2.5">
                        <div
                          className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", !accent && "bg-[#C94E58]/15 text-[#E87D70]")}
                          // 用场景首个目标平台的品牌色着色(与平台规范色签呼应);14≈8% 透明度,点到为止
                          style={accent ? { backgroundColor: `${accent}14`, color: accent } : undefined}
                        >
                          <Icon name={s.icon} className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1 pr-4 text-[15px] font-semibold leading-snug text-foreground">{s.name}</div>
                      </div>
                      <p className="mt-1.5 text-xs leading-snug text-muted-foreground line-clamp-1">{s.desc}</p>
                      <div className="mt-auto flex flex-wrap items-center gap-1 pt-2">
                        {s.deliverables.length > 0 && (
                          <span className="rounded-full bg-foreground/[0.06] px-2 py-0.5 text-xs font-medium text-foreground/75">
                            {s.deliverables.length} 项交付
                          </span>
                        )}
                        {/* 平台标签可点:点某平台 → 带该平台专属模板直达画布(stopPropagation 防触发整卡的通用场景) */}
                        {s.platforms.map((pid) => {
                          const pl = platById.get(pid);
                          if (!pl) return null;
                          const pAccent = usableAccent(pl.accent);
                          return (
                            <button
                              key={pid}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                pickScenePlatform(s, pl);
                              }}
                              title={`按「${pl.name}」平台专属模板开始`}
                              // 按钮态(08-31 老板反馈"看不出可点"):品牌色 tint 实底+描边+尾随箭头,
                              // 与整卡右上角 ArrowUpRight 同一「可点直达」语义;无可用 accent 落中性 primary
                              style={pAccent ? { backgroundColor: `${pAccent}14`, borderColor: `${pAccent}59`, color: pAccent } : undefined}
                              className={cn(
                                "group/chip flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-xs font-medium transition-[border-color,box-shadow,filter] hover:shadow-sm hover:brightness-110 dark:hover:brightness-125",
                                !pAccent && "border-[#C94E58]/30 bg-[#C94E58]/[0.10] text-[#E87D70] hover:border-[#C94E58]/60"
                              )}
                            >
                              {pl.name}
                              <ArrowUpRight className="size-3 opacity-60 transition-opacity group-hover/chip:opacity-100" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </ShelfSlot>
                );
              })}
            </Shelf>
          )}
        </div>

      </section>

      {preview && (
        <StylePreview
          item={preview.style}
          anchor={preview.anchor}
          catLabel={STYLE_CAT_LABELS[preview.style.category] || preview.style.category}
          onApply={() => pickStyle(preview.style)}
          onMouseEnter={cancelPreviewClose}
          onMouseLeave={schedulePreviewClose}
          onDismiss={closePreviewNow}
        />
      )}
    </div>
  );
}

/**
 * 风格卡悬停预览浮层:portal 到 body、fixed 定位(placeStylePreview 纯几何算位),
 * 含大图 + 名称 + 分类 + 「一键应用到无限画布」按钮。纯 hover 增强(aria-hidden),
 * 键盘/触屏不进这里(走整卡 onClick)。挂载后量真实高度重定位一次,防长图越界。
 */
function StylePreview({
  item,
  anchor,
  catLabel,
  onApply,
  onMouseEnter,
  onMouseLeave,
  onDismiss,
}: {
  item: StyleItem;
  anchor: DOMRect;
  catLabel: string;
  onApply: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onDismiss: () => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<PreviewPlacement | null>(null);
  const WIDTH = 340;
  useLayoutEffect(() => {
    const h = boxRef.current?.offsetHeight ?? 320;
    setPos(
      placeStylePreview(
        { left: anchor.left, top: anchor.top, right: anchor.right },
        { width: WIDTH, height: h },
        { width: window.innerWidth, height: window.innerHeight }
      )
    );
  }, [anchor]);
  return createPortal(
    // aria-hidden:纯 hover 视觉增强(内容在卡上已可达,读屏/键盘用户不 hover);内部按钮 tabIndex=-1
    // 保证容器内无可聚焦元素,不与 aria-hidden 冲突、Tab 序不会落进 portal 到 body 末尾的孤立按钮
    <div
      ref={boxRef}
      aria-hidden
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onWheel={onDismiss} // 滚轮停浮层上:浮层 portal 到 body、链不到网格滚动容器→不关就死锁;滚即关,下一下即滚网格
      style={{
        position: "fixed",
        left: pos ? pos.left : anchor.right + 12,
        top: pos ? pos.top : anchor.top,
        width: WIDTH,
        zIndex: 60,
        visibility: pos ? "visible" : "hidden", // 首帧定位算出前先藏,不闪一下错位
        transformOrigin: pos?.side === "left" ? "right center" : "left center", // 从贴卡那一侧展开
      }}
      className={cn(CARD, "overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/5 animate-fade-in dark:ring-white/10")}
    >
      {/* 预览图按真实 aspectRatio 完整呈现(不再 h-56 object-cover 裁掉海报头尾);object-contain+maxHeight
          兜底极端竖图不超视口,比例吻合时正好铺满不留边;深底letterbox不突兀 */}
      <img
        src={item.previewUrl}
        alt={item.subCategory}
        className="w-full bg-black object-contain"
        style={{ aspectRatio: item.aspectRatio || "1 / 1", maxHeight: "58vh" }}
      />
      <div className="p-3">
        <div className="truncate text-[15px] font-semibold text-foreground">{item.subCategory}</div>
        <div className="mt-0.5 text-xs text-muted-foreground">{catLabel}</div>
        <button
          type="button"
          tabIndex={-1}
          onClick={onApply}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Sparkles className="size-4" />
          一键应用到无限画布
        </button>
      </div>
    </div>,
    document.body
  );
}
