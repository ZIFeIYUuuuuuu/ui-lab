"use client";
import { useEffect, useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { useCreateInto } from "@/components/moyag/new-project-menu";
import { setWorkspaceHandoff } from "@/components/moyag/workspace-handoff";
import {
  EMPTY_INTENT_PICK, submitIntentPick, typeIntentText,
} from "@/lib/intent/route-intent";
import { IntentSubmitButton } from "@/components/moyag/views/intent-submit-button";
import GradientWaves from "@/components/moyag/fx/GradientWaves";
import { Film, Plus, X } from "@/components/moyag/icons";
import { HomeDesignPick, useHomeDesignRegion } from "@/components/moyag/home-design";
import { cn } from "@/lib/utils";

// 首页 = hero 输入卡（一句话直达工作台），别无他物。
// 2026-08-28：原「快捷入口行（QUICK_ACTIONS）」与「花瓣菱形导航（DIAMONDS）+ 花心新建」下架；
// 2026-08-31：「最新项目」区与 AI-POWERED 徽章亦下架——导航去处全在悬浮顶栏（top-nav），页内不再重复。

// 打字机占位（节奏对齐生产 ProjectsPage）。三条支路各 2 条，交替出现：不亲眼看到「剪成短片」「导 STEP」
// 这种句子，用户不会知道这里除了出图还能干别的。
const PLACEHOLDER_PHRASES = [
  "帮我给一款 299 元女士防晒衣做一套淘宝上新素材",
  "把这几段产品实拍剪成一条 15 秒卡点短片",
  "做一个直径 20、高 30 的带圆角底座，要能导 STEP",
  "生成一张 300L 商用冷柜的电商主图，主打快速制冷、节能 R290",
  "帮我把这段开箱素材粗剪一下，加字幕和转场",
  "把这个外壳的壁厚改成 2 毫米，导出 STL",
];

// 建议 chips（2026-08-31 Andrew）：对话框下随机挂 3 条「可以试试什么」，点击把示例句填入输入框。
// 池子按三条支路（画布/剪辑/3D）+ 审美自学习覆盖，让用户看见「除了出图还能干别的」。
const HOME_TIPS = [
  { label: "无限画布：一句话出整套上新素材", fill: "帮我给一款 299 元女士防晒衣做一套淘宝上新素材" },
  { label: "剪辑中心：开箱素材一键粗剪加字幕", fill: "帮我把这段开箱素材粗剪一下，加字幕和转场" },
  { label: "3D 也能聊：改壁厚直接导 STL", fill: "把这个外壳的壁厚改成 2 毫米，导出 STL" },
  { label: "电商主图：卖点突出一步到位", fill: "生成一张 300L 商用冷柜的电商主图，主打快速制冷、节能 R290" },
  { label: "15 秒卡点短片：实拍直接剪", fill: "把这几段产品实拍剪成一条 15 秒卡点短片" },
  { label: "越用越懂你：按你的审美出设计", fill: "按我以往的审美，给这款新品出 3 版包装设计" },
];

const STARTERS = [
  { label: "商品主图", fill: HOME_TIPS[3].fill },
  { label: "剪成短片", fill: HOME_TIPS[4].fill },
  { label: "修改 3D 模型", fill: HOME_TIPS[2].fill },
];

const MAX_HOME_MATERIALS = 8;

export function HomeView() {
  const { className: headlineClass, ...headlineRegion } = useHomeDesignRegion("headline");
  const { className: composerClass, ...composerRegion } = useHomeDesignRegion("composer");
  const glassComposer = composerRegion["data-home-design-variant"] !== "alternate";
  // hero 输入卡：一句话直达工作台的唯一触发口 —— 那句话寄存 workspace-handoff，直建空项目进目标工作台，
  // 由目标工作台的对话自动发出首条消息。
  // pick = 打的字 + 用户有没有手动改过去处。判定/改选/复位的规则全在 route-intent 的纯函数里，
  // 这里只负责把它接到 React 上（本仓 vitest 无 jsdom，写在组件里的判断是测不到的）。
  const [pick, setPick] = useState(EMPTY_INTENT_PICK);
  const canUseStarter = !pick.text.trim() || STARTERS.some(({ fill }) => fill === pick.text);
  // 建项目 + 跳转复用顶栏「新建项目」那把钩子：两处必须同源，否则登录门/防连点会长出第二份
  const { creating: routing, createInto } = useCreateInto();
  // 空态点提交钮=聚焦这里(entry-carousel 轮播态的唯一点击语义)
  const heroInputRef = useRef<HTMLTextAreaElement>(null);
  // 打字机占位：节奏对齐生产（首延 500ms/打 65ms/删 30ms/整句停 1800ms/换句 350ms）
  const [typedPh, setTypedPh] = useState("");
  // 建议 chips：挂载后才随机选 3 条（避免 SSR/水合两侧随机数不一致）
  const [tips, setTips] = useState<typeof HOME_TIPS>([]);
  // 素材只存在这个悬浮输入框里：+ 选完展示在左上角，按选择顺序排列，可逐个移除。
  const [homeMaterials, setHomeMaterials] = useState<Array<{ id: string; file: File; previewUrl: string }>>([]);
  const homeMaterialsRef = useRef(homeMaterials);
  const homeFileInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    homeMaterialsRef.current = homeMaterials;
  }, [homeMaterials]);
  useEffect(() => {
    return () => {
      for (const material of homeMaterialsRef.current) {
        if (material.previewUrl) URL.revokeObjectURL(material.previewUrl);
      }
    };
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- 随机 chips 须挂载后生成,避免 SSR/水合随机数不一致
  useEffect(() => { setTips([...HOME_TIPS].sort(() => Math.random() - 0.5).slice(0, 3)); }, []);
  useEffect(() => {
    if (!glassComposer) return;
    let i = 0, c = 0, del = false;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const full = PLACEHOLDER_PHRASES[i];
      c += del ? -1 : 1;
      setTypedPh(full.slice(0, c));
      if (!del && c === full.length) { del = true; t = setTimeout(tick, 1800); return; }
      if (del && c === 0) { del = false; i = (i + 1) % PLACEHOLDER_PHRASES.length; t = setTimeout(tick, 350); return; }
      t = setTimeout(tick, del ? 30 : 65);
    };
    t = setTimeout(tick, 500);
    return () => clearTimeout(t);
  }, [glassComposer]);

  // 整条提交接线（寄存 → 建项目 → 跳转）在 submitIntentPick 里，连同「寄存必须先于建项目」的顺序，
  // 都由 route-intent.test.ts 钉着。这里只把依赖接上，不做判断。
  const onGenerate = () => {
    if (routing) return;
    return submitIntentPick(pick, { setHandoff: setWorkspaceHandoff, createInto });
  };

  const addHomeMaterials = (files: readonly File[]) => {
    const room = Math.max(0, MAX_HOME_MATERIALS - homeMaterials.length);
    const accepted = files
      .filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"))
      .slice(0, room);
    if (!accepted.length) return;
    const stamp = Date.now();
    const next = accepted.map((file, index) => ({
      id: `${stamp}-${index}-${file.name}`,
      file,
      previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
    }));
    setHomeMaterials((current) => [...current, ...next].slice(0, MAX_HOME_MATERIALS));
  };

  const removeHomeMaterial = (id: string) => {
    setHomeMaterials((current) => {
      const removed = current.find((material) => material.id === id);
      const next = current.filter((material) => material.id !== id);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return next;
    });
  };

  const useExample = (example: string) => {
    setPick((current) => typeIntentText(current, example));
    heroInputRef.current?.focus();
  };

  return (
    // ⚠️不能加 overflow-hidden：配 flex-1（basis 0）会把 flex 最小高度归零，内容被裁剪、外层 main 失去滚动（07-10 无法下拉线上事故）
    <div className="home-aurora-shell relative isolate flex-1 flex flex-col justify-center">
      {/* 车G 液态折射滤镜 def（隐藏 svg；仅供 .glass-refract 的 backdrop-filter: url(#) 引用，@supports gate 决定是否生效）。 */}
      <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute" style={{ position: "absolute", width: 0, height: 0 }}>
        <filter id="moyag-glass-refract" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.013" numOctaves={2} seed={7} result="noise" />
          <feGaussianBlur in="noise" stdDeviation={1.4} result="softNoise" />
          <feDisplacementMap in="SourceGraphic" in2="softNoise" scale={18} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {/* 光柱动效已下架(2026-08-31 Andrew 定):组件保留在 fx/LightPillar.tsx 未接线,要复活在此处挂回 */}
      {/* 品红渐变波浪背景(React Bits GradientWaves@ogl,gradientwaves-20260831):夜间档 only,置于 vignette 雾层之下 */}
      <div className="pointer-events-none fixed inset-0 z-0 hidden dark:block" style={{ background: "linear-gradient(180deg, #0b0709 0%, #1a0d11 55%, #261116 100%)" }}>
        <GradientWaves horizonColor="#c94e58" waveColor="#e87d70" crestColor="#FFFFFF" brightness={1.2} fogDepth={20} />
      </div>
      <div className="home-aurora-vignette pointer-events-none fixed inset-0 z-0" />
      {/* Hero(2026-08-31 定版:AI-POWERED 徽章与「最新项目」区双双下架,首屏只剩标题+输入卡,
          整组等效放大一档——标题/副标/卡宽/卡内距/输入框最小高全部同步升) */}
      <section {...headlineRegion} className={cn("relative z-10 pb-6 px-4 text-center animate-fade-in", headlineClass)}>
        <HomeDesignPick region="headline" />
        {/* 标题/副标日夜双档：日间深字浅玻璃，夜间浅字黑玻璃 */}
        <h1 className="fx-hero-blur-in text-4xl md:text-6xl font-bold tracking-tight text-foreground">
          让设计<span className="aurora-brand-text">更简单</span>
        </h1>
        <p className="mt-4 text-base md:text-lg text-muted-foreground dark:text-white/68 max-w-2xl mx-auto">
          自进化 AI 设计系统，学习用户审美与习惯，生成更懂你的设计
        </p>
      </section>

      {/* 输入区：一句话直达工作台的唯一触发口。判出去处 → 建项目 → 带着那句话进对应工作台
          （2026-08-13 起是三选一，不再只进画布） */}
      <section className={cn("relative z-10 px-4 max-w-4xl w-full mx-auto animate-fade-in", !glassComposer && "lg:pb-[58px]")}>
        <div
          {...composerRegion}
          data-home-hero
          className={cn("rounded-2xl p-2.5 md:p-3", glassComposer && "holo-glass glass-refract", composerClass)}
          style={glassComposer ? { background: "linear-gradient(180deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.05) 100%)" } : undefined}
        >
          <HomeDesignPick region="composer" />
          <div className={`relative rounded-xl${homeMaterials.length ? " pt-2" : ""}`}>
            {homeMaterials.length > 0 && (
              <div
                data-home-material-row
                className="mb-2 flex gap-2 overflow-x-auto px-2 [&::-webkit-scrollbar]:hidden"
                style={{ scrollbarWidth: "none" }}
              >
                {homeMaterials.map((material) => (
                  <span
                    key={material.id}
                    data-home-material={material.file.name}
                    className="flex max-w-[180px] shrink-0 items-center gap-1.5 rounded-lg border border-white/12 bg-white/10 py-1 pl-1 pr-1 text-[11px] text-white"
                  >
                    {material.previewUrl ? (
                      <img src={material.previewUrl} alt="" className="size-6 shrink-0 rounded object-cover" />
                    ) : (
                      <span className="grid size-6 shrink-0 place-items-center rounded bg-white/10">
                        <Film className="size-3.5 text-white/85" />
                      </span>
                    )}
                    <span className="min-w-0 truncate">{material.file.name}</span>
                    <button
                      type="button"
                      title="移除素材"
                      aria-label={`移除素材 ${material.file.name}`}
                      onClick={() => removeHomeMaterial(material.id)}
                      className="grid size-5 shrink-0 place-items-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <X className="size-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <Textarea
              ref={heroInputRef}
              value={pick.text}
              onChange={(e) => setPick((current) => typeIntentText(current, e.target.value))}
              aria-label="描述你想做的内容"
              placeholder={glassComposer ? typedPh || "说一句你想做的事..." : "说说你要做什么，或从下方示例开始。"}
              className="min-h-[170px] w-full resize-none border-0 shadow-none focus-visible:ring-0 bg-transparent px-2 pb-10 pt-2 pr-12 text-base text-white placeholder:text-white/80 placeholder:text-lg"
            />
            <input
              ref={homeFileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                event.target.value = "";
                addHomeMaterials(files);
              }}
            />
            <button
              type="button"
              data-home-add-material
              title="添加素材"
              aria-label="添加素材"
              onClick={() => homeFileInputRef.current?.click()}
              className={cn(
                "absolute bottom-3 right-3 flex h-9 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/10 text-white/90 transition-colors hover:bg-white/20 hover:text-white",
                glassComposer ? "w-9" : "px-3 text-xs"
              )}
            >
              <Plus className="size-4" />
              {!glassComposer && "添加素材"}
            </button>
          </div>
          <div data-home-submit-row className="mt-2.5 flex items-center justify-center pt-2.5 border-t border-white/10">
            {!glassComposer && (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="起稿示例" hidden={!canUseStarter}>
                {STARTERS.map(({ label, fill }) => (
                  <button
                    key={label}
                    type="button"
                    className="rounded-md border border-white/15 px-2.5 py-1.5 text-xs text-white/85 hover:border-[#e87d70]/70 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#f3b0a4]"
                    onClick={() => useExample(fill)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <IntentSubmitButton
              pick={pick}
              busy={routing}
              guideEmpty={!glassComposer}
              onSubmit={() => void onGenerate()}
              onEmptyClick={() => heroInputRef.current?.focus()}
            />
          </div>
        </div>
        {/* 建议 chips：液态玻璃(.glass-pill)胶囊，点击填句进输入框并聚焦 */}
        {glassComposer && tips.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-3 animate-fade-in">
            {tips.map((t) => (
              <button
                key={t.label}
                type="button"
                className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-white/85 transition-colors hover:border-[#C94E58]/60 hover:bg-[#C94E58]/10 hover:text-[#E87D70]"
                onClick={() => useExample(t.fill)}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 「最新项目」区已下架(2026-08-31 定版);组件 home-recent-projects.tsx 保留未接线,要复活在此挂回 */}
    </div>
  );
}
