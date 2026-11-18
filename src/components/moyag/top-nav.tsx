"use client";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useMoyag, type ViewKey } from "@/store/moyag";
import { useAuth } from "@/store/auth";
import { LensFilter } from "@/components/moyag/fx/LensFilter";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { createBlankProject } from "@/components/moyag/blank-project";
import { HomeDesignPick, useHomeDesignRegion } from "@/components/moyag/home-design";
import { markProjectDraft } from "@/lib/projects/project-draft";
import type { ProjectWorkspace } from "@/lib/projects/project-workspace";

// 顶栏导航。原「品牌库」「灵感库」两项合并进新增的「资料库」——现整合 品牌库 + 上传的生产资料 + 共享给我
// (灵感库分区 2026-07-19 撤下,唯一入口=画布②创意库;独立 InspirationView 无入口保留)
// (企业级共享,见 views/resources)。「创意脚本库」独立页已下沉为画布 Dock ② 抽屉(2026-07-15 用户定版:
// 脚本消费语境=画布对话,顶栏不再设入口)。dashboard/copywriting/history 三视图代码保留但顶栏无入口。
const NAV: { key: ViewKey; label: string }[] = [
  { key: "home", label: "首页" },
  { key: "projects", label: "项目库" },
  { key: "resources", label: "资料库" },
  { key: "canvas", label: "无限画布" },
  { key: "video-studio", label: "剪辑中心" },
  { key: "model3d", label: "3D入口" },
];
// 2026-08-31 定版:「个人中心」tab 下架(入口=右侧头像钮)、「+新建项目」下拉整体下架;
// 「无限画布」升为一等 tab(位于 资料库/剪辑中心 之间)——点它=建空项目直进画布(useCreateInto)。

// 灵动岛顶栏(造型移植自 aurora-notch-logo 分支)。深壳浅纸:notch 恒为深色氛围壳,明暗主题下都成立。
// 隐现行为不在此组件里:app-shell 全局把本组件脱流成悬浮层 + 鼠标贴顶(≤6px)滑入滑出
// (对症化解了当年"改全站布局度量/与画布顶部交互冲突"两点);触屏/无鼠标设备仍在文档流内常显。
//
// island 宽度=内容宽(w-fit),不是写死的一条横杠:岛该有多长由它装了什么决定,加减按钮自动跟着变。
// max-w 只当上限;内容超过可用宽时 fit-content 自己退回填满,窄屏行为与旧版一致。
// 积分不在这儿——余额只在个人中心一处显示(2026-08-13 用户定版),这里少一颗,岛就短一截。
export function TopNav({ floating }: {
  /**
   * 悬浮态(鼠标设备):外面那层壳整幅铺满且恒 pointer-events-none,岛得自己把点击接回来。
   * 流内态(触屏/无鼠标)一定不能开——那会盖掉 Radix 开菜单时打在 body 上的 pointer-events:none,
   * 菜单开着点主题会「关菜单+切主题」一次做两件事。
   */
  floating?: boolean;
  /** 兼容旧调用方：顶栏自身已不再承载新建项目菜单。 */
  onPinnedChange?: (pinned: boolean) => void;
}) {
  const view = useMoyag((s) => s.view);
  const { className: designClass, ...designRegion } = useHomeDesignRegion("navigation", view === "home");
  const horizontal = designRegion["data-home-design-variant"] === "alternate";
  const go = useMoyag((s) => s.go);
  const token = useAuth((s) => s.token);
  const authUser = useAuth((s) => s.user);
  const openLoginPrompt = useAuth((s) => s.openLoginPrompt);
  const [mounted, setMounted] = useState(false);
  const [creatingWorkspace, setCreatingWorkspace] = useState<ProjectWorkspace | null>(null);
  // 真实登录态(token)才显头像并可进个人中心;匿名显「登录」入口(demo 展示≠已登录)
  const loggedIn = mounted && !!token;
  const avatarInitial = (authUser?.name || authUser?.email || "M").trim().slice(0, 1).toUpperCase();
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // 画布 tab 自己点亮,首页不再代管 canvas 态
  const isActive = (k: ViewKey) => {
    if (k === "home") return view === "home" || view === "agent-working";
    return view === k;
  };
  const navGo = (k: ViewKey) => {
    // 从其他页面点击「剪辑中心」总是开启一个新草稿。未操作直接退出时，
    // video-studio 的草稿清理会删除它；发生内容变更后才会保留。
    if (k === "video-studio") {
      if (view === k || creatingWorkspace) return;
      setCreatingWorkspace(k);
      void createBlankProject(k, (id) => {
        markProjectDraft(id);
        go(k, id);
      }).finally(() => setCreatingWorkspace(null));
      return;
    }
    // 「无限画布」「3D入口」仍是点即建空项目直进(useCreateInto 语义,2026-08-31 定版)。
    if (k === "canvas" || k === "model3d") {
      if (view === k || creatingWorkspace) return;
      setCreatingWorkspace(k);
      void createBlankProject(k, (id) => {
        markProjectDraft(id);
        go(k, id);
      }).finally(() => setCreatingWorkspace(null));
      return;
    }
    go(k);
  };
  // 窄屏 select 恒受控在真实 view 上:落到 NAV 外的视图(个人中心等)时补一个隐藏 option 占位。
  // 旧写法 fallback 到 "home" 会让「在个人中心选首页」因 value 未变而不触发 onChange,人被卡死在页里。
  const viewInNav = NAV.some((n) => n.key === view);

  return (
    <header className="z-40 w-full px-3 pb-1 pt-3">
      {/* 车J 液态折射滤镜 def(常驻:notch 在哪它在哪;缺了它 notch 的 url() backdrop-filter 会整条失效)。 */}
      <LensFilter />
      {/* 岛变短之后,两侧空白处看得见页面就该点得动页面:壳恒 none、点击由岛接回来(仅悬浮态)。
          页面顶部**不再为它留跑道**,所以它现身时是直接压在内容上的 —— 靠 .apple-nav-notch 的
          半透明+毛玻璃让下面的页头仍然透得出来(见 globals.css);别把底色改回不透明。 */}
      {/* data-top-nav = 新手引导(tour)的锚点,别删:它只在生产有,git 里没有 */}
      <div {...designRegion} data-top-nav className={cn(
        "apple-nav-notch mx-auto flex min-h-14 w-fit max-w-[1240px] items-center gap-2 lg:gap-4 px-2 py-1.5 sm:px-3",
        floating && "pointer-events-auto",
        designClass
      )}>
        {view === "home" && <HomeDesignPick region="navigation" />}
        {/* Logo */}
        <button onClick={() => go("home")} className="apple-nav-logo" aria-label="MOYAG 首页">
          <span className="flex flex-col leading-none">
            <span className="flex h-6 items-center self-center">
              <Image
                src="/brand/moyag-wordmark.png"
                width={1108}
                height={325}
                alt=""
                unoptimized
                loading="eager"
                className="h-auto w-[3.75rem]"
                data-opening-destination="word"
              />
            </span>
            <span data-opening-tagline className="hidden text-[10px] font-semibold tracking-[0.22em] text-foreground/50 transition-opacity duration-200 dark:text-white/48 sm:block">AGENT CANVAS</span>
          </span>
        </button>

        {/* Nav(lg 起放得下 pills;更窄屏走下拉)。 */}
        <nav className="hidden flex-1 items-center justify-center gap-2.5 lg:flex" aria-label="主导航">
          {NAV.map((n) => (
            <button
              key={n.key}
              onClick={() => navGo(n.key)}
              disabled={creatingWorkspace !== null}
              aria-current={isActive(n.key) ? "page" : undefined}
              data-home-horizontal-item={horizontal || undefined}
              className={horizontal ? undefined : cn("apple-pill-nav-item", isActive(n.key) && "is-active")}
            >
              <span className="pill-label">{n.label}</span>
              {!horizontal && <span className="pill-label-hover" aria-hidden="true">{n.label}</span>}
            </button>
          ))}
        </nav>

        {/* 窄屏菜单(lg 以下) */}
        <div className="flex min-w-0 flex-1 items-center justify-center lg:hidden">
          <select
            className="apple-nav-select"
            value={view}
            onChange={(e) => navGo(e.target.value as ViewKey)}
            disabled={creatingWorkspace !== null}
            aria-label="选择页面"
          >
            {NAV.map((n) => (
              <option key={n.key} value={n.key}>{n.label}</option>
            ))}
            {!viewInNav && (
              <option value={view} hidden>{view === "profile" ? "个人中心" : "当前页面"}</option>
            )}
          </select>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          {/* 「+新建项目」下拉已下架(2026-08-31):画布经「无限画布」tab、其余经各自 tab 内入口 */}
          {/* 主题切换已下架:全站锁暗色单主题(forcedTheme="dark"),切换按钮无意义故移除 */}

          {/* 登录态:头像可进个人中心;匿名:「登录」按钮弹登录 */}
          {loggedIn ? (
            <button type="button" className="apple-nav-avatar" onClick={() => go("profile")} aria-label="个人中心" title="个人中心">
              {avatarInitial}
            </button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="apple-nav-action"
              onClick={() => openLoginPrompt("登录后即可创建与管理你的项目")}
            >
              登录
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
