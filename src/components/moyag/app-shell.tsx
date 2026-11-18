"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentType, CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { useMoyag, type ViewKey } from "@/store/moyag";
import { TopNav } from "@/components/moyag/top-nav";
import { HomeDesignProvider, HomeDesignToolbar } from "@/components/moyag/home-design";
import { BrandMark } from "@/components/moyag/BrandMark";
import { nextRevealed } from "@/components/moyag/reveal-state";
import { dockRunwayPx, dockStaticRunwayPx } from "@/components/moyag/edge-dock";
import { useAuth, fetchCurrentUser } from "@/store/auth";
import {
  HOME_TOUR_KEY,
  VISITED_VIEWS_KEY,
  addVisitedView,
  decideNavPin,
  looksLikeReturningUser,
  parseVisitedViews,
} from "@/lib/tour/first-run";
import { browserStorage, readSeen, writeSeen } from "@/lib/tour/tour-storage";
import { TOUR_FINISHED_EVENT } from "@/components/moyag/tour/tour-overlay-events";
import { useLiquidPointerFeedback } from "@/components/moyag/use-liquid-pointer-feedback";

const ViewLoading = () => (
  <div data-testid="view-loading" className="flex min-h-[280px] flex-1 items-center justify-center px-6 py-12 text-sm text-muted-foreground">
    <div className="flex flex-col items-center gap-3">
      <BrandMark size="clamp(28px, 4vw, 40px)" />
      <span>正在加载工作区...</span>
    </div>
  </div>
);

const LoginModal = dynamic(
  () => import("@/components/moyag/LoginModal").then((module) => module.LoginModal),
  { ssr: false, loading: () => null }
);
const CanvasDock = dynamic(
  () => import("@/components/moyag/canvas/CanvasDock").then((module) => module.CanvasDock),
  { ssr: false, loading: () => null }
);
const VersionWatcher = dynamic(
  () => import("@/components/moyag/VersionWatcher").then((module) => module.VersionWatcher),
  { ssr: false, loading: () => null }
);

const VideoStudioView = dynamic(() => import("@/components/moyag/views/video-studio").then((module) => module.VideoStudioView), { ssr: false, loading: ViewLoading });
// 3D 入口与合规弹窗不在 other-views 那本册子里(它成册于剪辑分支分叉之前),
// 按同款懒加载单独登记——否则 VIEWS.model3d 与 canvas 视图的弹窗都会取不到组件。
const Model3dStudioView = dynamic(() => import("@/components/moyag/views/model3d-studio").then((module) => module.Model3dStudioView), { ssr: false, loading: ViewLoading });
// 定价页单独登记(同 video-studio 例):完整会员套餐,个人版/企业版 + 月付/年付。
const PricingView = dynamic(() => import("@/components/moyag/views/pricing").then((module) => module.PricingView), { ssr: false, loading: ViewLoading });
const AiLabelConsentDialog = dynamic(
  () => import("@/components/moyag/compliance/AiLabelConsentDialog").then((module) => module.AiLabelConsentDialog),
  { ssr: false, loading: () => null }
);
const HelpButton = dynamic(
  () => import("@/components/moyag/help/HelpButton").then((module) => module.HelpButton),
  { ssr: false, loading: () => null }
);
const SiteTour = dynamic(
  () => import("@/components/moyag/tour/SiteTour").then((module) => module.SiteTour),
  { ssr: false, loading: () => null }
);
const OtherViews = dynamic(
  () => import("@/components/moyag/views/other-views").then((module) => module.OtherViews),
  { ssr: false, loading: ViewLoading }
);

const VIEWS: Record<ViewKey, ComponentType> = {
  home: OtherViews,
  "agent-working": OtherViews,
  canvas: OtherViews,
  brands: OtherViews,
  "video-studio": VideoStudioView,
  // 3D 建模独立入口(2026-08-03 从画布技能席位拆出,与视频产品线区隔)
  model3d: Model3dStudioView,
  // 2026-07-19 起无 UI 入口(资料库灵感库分区已撤,灵感唯一入口=画布②创意库);同 dashboard/history 例保留注册
  inspiration: OtherViews,
  resources: OtherViews,
  projects: OtherViews,
  profile: OtherViews,
  dashboard: OtherViews,
  history: OtherViews,
  copywriting: OtherViews,
  pricing: PricingView,
  admin: OtherViews,
};

const VIEW_KEYS = new Set(Object.keys(VIEWS));

// 这些页面左侧也挂画布同款竖排 Dock(画布自身在 CanvasView 内挂,不在此列以免双份)。
// inCanvas=false:画布专属按钮走「记意图 → 进画布 → 自动执行」(见 canvas-intent.ts)
// 剪辑中心不挂:原本的理由是六镜头工作台自带 280px 左镜头栏会被悬浮 Dock 遮挡(2026-07-17 摘除)。
// 那个工作台已于 2026-08-06 退役删除,但结论不变 —— 自动剪辑那格由 AutoVideoCanvasWorkspace
// 自己挂 CanvasDock,再叠一份全局 Dock 就是两条竖栏打架。
// 资料库不挂(2026-07-18):它自带 tab 竖栏(品牌库/上传资料/共享给我)作左导航,
// 再叠全局 Dock 就是两条左栏打架、品牌库 tab 被淹没不好找。
const DOCK_VIEWS = new Set<ViewKey>([]);

// 未登录只开放首页。其余视图无论入口、直链还是刷新，都在渲染层统一弹登录。
const PUBLIC_VIEWS = new Set<ViewKey>(["home"]);

// 顶栏隐现阈值(模块级=稳定,不进 effect 依赖数组):
const NAV_SHOW_AT = 6; // 鼠标贴到屏幕最顶端(≤6px)才唤出——避开画布 top-3(12px)的画笔/属性面板
const NAV_HIDE_AT = 76; // 鼠标落到顶栏下方(>76px)收起;6~76 之间维持当前态(滞回,防抖动)

/** 地址栏 → 视图状态。路径第一段是视图名,?project= 是项目上下文 */
function parseLocation(): { view: ViewKey; projectId: string | null } {
  const seg = window.location.pathname.split("/")[1] || "home";
  const view = (VIEW_KEYS.has(seg) ? seg : "home") as ViewKey;
  const projectId = new URLSearchParams(window.location.search).get("project");
  return { view, projectId };
}

// 本模块是纯客户端 chunk(入口 dynamic ssr:false):加载时先把地址栏校准进 store,
// 首帧即正确视图——在画布/剪辑中心刷新不再跳回首页,也没有先渲染首页再切走的闪帧
if (typeof window !== "undefined") {
  // 积分邀请码(car1):最早捕获 ?ic=(早于下方视图→地址栏同步 pushState 把 query 清掉),
  // 存 sessionStorage 供 AuthForm 读预填;链接落 home 也不丢。(邀请链接 ?invite= 免验证码通道已退役。)
  const ic = new URLSearchParams(window.location.search).get("ic");
  if (ic) sessionStorage.setItem("moyag_credit_code", ic.trim());
  const target = parseLocation();
  if (target.view !== "home" || target.projectId) {
    useMoyag.setState({ view: target.view, currentProjectId: target.projectId });
  }
}

// 未登录入口闸:挂载即弹登录弹窗,不渲染任何占位工作台/按钮(直接就是登录弹窗)。
// 登录弹窗关掉(用户选择暂不登录)→ 退回首页。
function LoginGate() {
  const reason = "进入该工作台需要登录";
  const loginPromptOpen = useAuth((s) => s.loginPromptOpen);
  const go = useMoyag((s) => s.go);
  const prev = useRef(loginPromptOpen);
  useEffect(() => {
    useAuth.getState().openLoginPrompt(reason);
  }, [reason]);
  useEffect(() => {
    // 只在「弹窗曾打开→又被关闭」时退回,首次挂载默认关闭不触发
    if (prev.current === true && loginPromptOpen === false) go("home", null);
    prev.current = loginPromptOpen;
  }, [loginPromptOpen, go]);
  return null;
}

export function AppShell() {
  return <HomeDesignProvider><AppShellContent /></HomeDesignProvider>;
}

function AppShellContent() {
  useLiquidPointerFeedback();
  const view = useMoyag((s) => s.view);
  const currentProjectId = useMoyag((s) => s.currentProjectId);
  const go = useMoyag((s) => s.go);
  const token = useAuth((s) => s.token);
  const setAuth = useAuth((s) => s.setAuth);
  const setUser = useAuth((s) => s.setUser);

  // 浏览器前进/后退同步回视图
  useEffect(() => {
    const onPop = () => {
      const target = parseLocation();
      useMoyag.getState().go(target.view, target.projectId);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // 带 ?ic= 进来(模块级已存 sessionStorage)且未登录 → 弹注册弹窗,AuthForm 会读 sessionStorage 预填码、切到注册态。
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("moyag_credit_code") && !useAuth.getState().token) {
      useAuth.getState().openLoginPrompt("完成注册即领取积分");
    }
  }, []);

  // 视图状态写回地址栏(二级路径);与当前地址一致时不写,避免和 popstate 互相触发
  useEffect(() => {
    const params = new URLSearchParams();
    if (currentProjectId) params.set("project", currentProjectId);
    // 剪辑档位是剪辑中心自身的可分享状态。AppShell 仍负责规范化
    // 全局地址，但不能在刷新时把 ?mode=manual/automatic 丢掉。
    if (view === "video-studio") {
      const editingMode = new URLSearchParams(window.location.search).get("mode");
      if (editingMode === "manual" || editingMode === "automatic") params.set("mode", editingMode);
    }
    const query = params.toString();
    const url = view === "home" ? "/" : `/${view}${query ? `?${query}` : ""}`;
    if (window.location.pathname + window.location.search !== url) {
      window.history.pushState(null, "", url);
    }
  }, [currentProjectId, view]);

  useEffect(() => {
    fetchCurrentUser()
      .then(({ user: u, token: t, sessionExpired }) => {
        if (sessionExpired) {
          // 会话过期:清 token(logout 触发本 effect 重跑拉 demo 身份)+显性弹登录。
          // 旧行为是揣着过期 token 静默变成 demo 视图——「我的项目全不见了」的根因。
          const { logout, openLoginPrompt } = useAuth.getState();
          logout();
          openLoginPrompt("登录已过期,请重新登录");
          return;
        }
        // 拉取无用户(如后端 503 基础设施故障):保住现有 token 不登出,只停 spinner,稍后可重试
        if (!u) { useAuth.setState({ loading: false }); return; }
        // 这里只管登录态引导(顶栏不再显示积分,余额由个人中心自己拉 /api/me,兜底读这里落进 store 的值)
        if (t) setAuth(u, t); else setUser(u);
      })
      .catch(() => { useAuth.setState({ loading: false }); }); // 拉取失败也要放行,别让 Profile 永转 spinner
  }, [token]);

  // 滚动容器是 main(壳子定高后 body 不再滚),切视图回顶部
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [view]);

  // 顶栏隐现——全局(所有视图)。第一性:旧版(top-nav.tsx 注释)砍掉隐现的两个顾虑是
  // (1)悬停隐藏会改全站布局度量 (2)与画布顶部交互冲突。对症解:
  // (1)顶栏脱离文档流成悬浮层,不占高度 → hide/show 零 reflow,main 吃满整屏;
  // (2)采用 macOS 菜单栏式"鼠标贴到屏幕最顶端(≤6px)才唤出",避开画布 top-3(12px)的画笔/
  //    属性面板;且用全局 mousemove 判定、不铺任何捕获层,隐藏态对页面零遮挡。
  const [navRevealed, setNavRevealed] = useState(true);
  // 惰性初始化(本模块 ssr:false,首帧读 window 安全):首帧即判定悬浮/常显,不"先流内后悬浮"闪一下。
  // 指针类型在一次会话内视为不变,故只读一次、无 setter(避免 effect 内 setState)。
  const [autoHideNav] = useState(
    () => typeof window !== "undefined" && (window.matchMedia?.("(pointer: fine)")?.matches ?? true)
  );
  // 首会话钉住顶栏。惰性读(本模块 ssr:false,首帧读 storage 安全,同上面的 autoHideNav);
  // 一律走 tour-storage 那套带 try/catch 的读法 —— 裸调 window.localStorage 在「禁用站点
  // 数据」时抛 SecurityError,而在 useState 初值里抛异常会把**整个应用**白掉,不只是引导。
  const [visitedViews, setVisitedViews] = useState<string[]>(() =>
    parseVisitedViews(readSeen(VISITED_VIEWS_KEY))
  );
  const [homeTourSeen, setHomeTourSeen] = useState(() => readSeen(HOME_TOUR_KEY) !== null);
  const [returningUser] = useState(() => looksLikeReturningUser(browserStorage()));
  const navPinned = decideNavPin({
    homeTourSeen,
    visitedViewCount: visitedViews.length,
    returningUser,
  });
  const navAlwaysVisible = view === "home";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 切视图就是这里的事件源;没变时 updater 返回同一引用,不会级联
    setVisitedViews((current) => {
      const next = addVisitedView(current, view);
      if (next !== current) writeSeen(VISITED_VIEWS_KEY, JSON.stringify(next));
      return next;
    });
  }, [view]);

  // 看完首页引导当场放开,不用等下次刷新
  useEffect(() => {
    const onFinished = (e: Event) => {
      if ((e as CustomEvent<{ surface?: string }>).detail?.surface === HOME_TOUR_KEY) {
        setHomeTourSeen(true);
      }
    };
    window.addEventListener(TOUR_FINISHED_EVENT, onFinished);
    return () => window.removeEventListener(TOUR_FINISHED_EVENT, onFinished);
  }, []);

  const lastMouseYRef = useRef(9999);
  // 顶栏交互钉住(新建项目下拉展开/建项目中)。用 ref:mousemove 监听只挂一次,从 ref 读最新值。
  // 解钉不主动收起——交还给正常信号(下一次 mousemove / 切视图的 peek 定时),避免与 1.6s 初亮打架。
  const navPinnedRef = useRef(false);
  const onNavPinnedChange = useCallback((pinned: boolean) => {
    navPinnedRef.current = pinned;
    if (pinned) setNavRevealed(true);
  }, []);
  // 隐现监听——仅鼠标设备:贴顶(≤6px)唤出、离顶(>76px)收起。触屏/无鼠标保持常显(流内),不挂监听。
  useEffect(() => {
    if (!autoHideNav) return;
    const onMove = (e: MouseEvent) => {
      lastMouseYRef.current = e.clientY;
      // 钉住(首会话引导期)只短路顶栏显隐,不摘监听:此时仍要记录指针位置——
      // peek 定时器(切视图/解钉时重跑)靠 lastMouseYRef 决定收不收,摘了监听它就是陈值。
      // (菜单钉 navPinnedRef 与引导钉 navPinned 是两回事:前者进 nextRevealed,后者整段短路)
      if (!navPinned && !navAlwaysVisible) {
        setNavRevealed((prev) => nextRevealed({ prev, distance: e.clientY, showAt: NAV_SHOW_AT, hideAt: NAV_HIDE_AT, pinned: navPinnedRef.current }));
      }
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [autoHideNav, navAlwaysVisible, navPinned]);
  // 每进一个视图先把顶栏亮 1.6s 供发现,随后若鼠标不在顶部则收起。命令式"亮→自动收起"动画,
  // 由视图切换触发,故此处的初亮是有意的 effect 内 setState。
  useEffect(() => {
    if (!autoHideNav || navPinned || navAlwaysVisible) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNavRevealed(true);
    const peek = window.setTimeout(() => {
      if (lastMouseYRef.current > NAV_HIDE_AT && !navPinnedRef.current) setNavRevealed(false);
    }, 1600);
    return () => window.clearTimeout(peek);
  }, [view, autoHideNav, navAlwaysVisible, navPinned]);

  const Current = !PUBLIC_VIEWS.has(view) && !token ? LoginGate : (VIEWS[view] ?? OtherViews);

  // 页面分区(辉哥统一配色的四分区):home=entry / Agent 工作页=flow / 画布+剪辑+3D=compose / 其余=browse。
  // 浅色下分区类不上底色(ECS 现状);暗色下由 globals.css 尾段给各分区配 Black+Aurora 底。
  const pageMode =
    view === "home"
      ? "entry"
      : view === "agent-working"
        ? "flow"
        : view === "canvas" || view === "video-studio" || view === "model3d"
          ? "compose"
          : "browse";
  // 顶部**不留任何跑道**:顶栏是浮层,平时不在场,为它永久空出一条 76px 就是页面顶上一道
  // 什么都没有的死带(用户圈红的正是它)。现身那一刻它半透明压在内容上 —— 宁可短暂遮一下,
  // 也不要为 95% 时间不在场的东西永久让位。左栏同理:只让开左缘那个把手,不让开整条胶囊。
  // 走 inline style 而不是 pl-[40px]:Tailwind 任意值必须是源码里的完整字面量才会被扫描生成,
  // 写成类名就等于把常量再抄一遍、从此与 dockRunwayPx 各漂各的。
  // autoHideNav 就是 (pointer: fine) —— 与左栏隐现同一个判据。恒显设备(触屏)那里栏永远在场,
  // 还按把手宽让位就是让它永久压住内容左边一条;恒显与隐现必须是两个数。
  const dockHere = DOCK_VIEWS.has(view);
  const mainPadding: CSSProperties = dockHere
    ? { paddingLeft: autoHideNav ? dockRunwayPx() : dockStaticRunwayPx() }
    : {};
  const mainRegion = (
    <main
      ref={mainRef}
      style={mainPadding}
      className={cn(
        "flex-1 min-h-0 flex flex-col overflow-y-auto",
        // 钉住 = 顶栏永久占着屏幕最上面那 76px。browse/flow 早就留了跑道,entry(首页)与
        // compose(画布/剪辑/3D)没留 —— 因为今天它只在切页后亮 1.6 秒,压一下没人计较。
        // 钉住之后这条压盖就是永久的:直接落在 /canvas?project=… 的人(书签/刷新/别人分享的
        // 链接,见本文件顶部的地址栏校准)会发现画布顶栏整条被盖住点不动,
        // 而那正好是画布引导第 5 张卡要指的地方。
        // ⚠️这条与上面 mainPadding 的 paddingTop 会同时命中(browse/flow 且首会话钉住时):
        // 同值 76,inline 胜出,结果一致;别为了"去重"删掉任何一条 —— 它俩管的是不同分区。
        autoHideNav && navPinned && "pt-[76px]"
      )}
    >
      {pageMode === "browse" || pageMode === "entry" ? (
        <div key={view} className="moyag-view-fade flex flex-1 min-h-0 flex-col">
          <Current />
        </div>
      ) : (
        <Current />
      )}
    </main>
  );

  // 隐现态(鼠标设备,全局):顶栏悬浮化(脱流),鼠标贴顶滑入、离顶滑出;main 吃满整屏,不被顶栏挤矮。
  if (autoHideNav) {
    return (
      <div className={cn("app-shell relative h-screen flex flex-col bg-transparent", `app-mode-${pageMode}`)}>
        {mainRegion}
        {view === "home" && <HomeDesignToolbar />}
        {/* 左栏与顶栏同一套手感:平时只留把手,鼠标贴左沿才滑出。
            2026-08-13 用户定版后这不再是开关 —— 画布/剪辑工作台/项目库/个人中心四处一致。 */}
        {DOCK_VIEWS.has(view) && <CanvasDock inCanvas={false} onNavigate={go} peekKey={view} />}
        <div
          className={cn(
            // 恒 pointer-events-none:这层壳整幅铺满(inset-x-0),而灵动岛只占中间一截——
            // 显形态若让整幅吃点击,岛两侧的空白就成了看得见页面却点不动的死带。
            // 点击交给岛自己的 pointer-events-auto(见 top-nav 的 floating);隐现判定走 window mousemove,
            // 与 pointer-events 无关,焦点唤出走 onFocusCapture(focus 事件不受 pointer-events 影响)。
            // ⚠️收起态靠 -translate-y-full 把岛整个移出视口(岛底沿落在 y=-4px,那 4px 来自 header 的
            // pb-1):动 header 的 padding / 给岛加 outline 之前,先想清楚隐藏态的岛会不会探回屏幕里吃点击。
            "pointer-events-none absolute inset-x-0 top-0 z-[55] transition-transform duration-300 ease-out",
            // 两路或:navRevealed=鼠标贴顶的隐现状态机 / navPinned=首会话引导钉。
            // navRunway(浏览页恒显通栏)这一路已随通栏方案整体撤掉 —— 顶部不再留跑道,
            // 顶栏一律隐现、现身时半透明压在内容上。但 navPinned 必须留:
            // 漏掉它,首会话引导就指着一条会自己缩回去的顶栏,而锚点判定当场落空。
            navAlwaysVisible || navRevealed || navPinned ? "translate-y-0" : "-translate-y-full"
          )}
          onFocusCapture={() => setNavRevealed(true)}
        >
          <TopNav floating onPinnedChange={onNavPinnedChange} />
        </div>
        {/* 非画布页的认路引导。两个分支传的 autoHideNav 不同 —— 触屏那支顶栏常显,
            首页第 2 卡里「鼠标移到屏幕最上沿」那条要去掉 */}
        <SiteTour autoHideNav={autoHideNav} />
        {/* 无 Dock 的页面右下角补一枚 ❓;有 Dock 的沿用 Dock 自己那枚,同屏不重复 */}
        <HelpButton />
        <LoginModal />
        <VersionWatcher />
        {/* AI 标识须知(每账号一次,自带判据:同意过就返回 null)。挂在这里而不是 CanvasView 内部——
            那里有加载/错误/就绪三个 return 分支,画布加载完会让弹窗卸载重挂、把用户刚拨开的开关打回默认。 */}
        {view === "canvas" && <AiLabelConsentDialog />}
      </div>
    );
  }

  return (
    <div className={cn("app-shell relative h-screen flex flex-col bg-transparent", `app-mode-${pageMode}`)}>
      {/* 流内态(触屏/无鼠标)不传 floating:壳不存在,pointer-events-auto 反而会盖掉
          Radix 开菜单时打在 body 上的 pointer-events:none(见 top-nav 的 floating 注释) */}
      <TopNav />
      {mainRegion}
      {view === "home" && <HomeDesignToolbar />}
      {/* 触屏/无鼠标:左栏不隐现(useEdgeReveal 自己会因 pointer:coarse 恒显),
          两支传一样的 props —— 免得日后只改一支 */}
      {DOCK_VIEWS.has(view) && <CanvasDock inCanvas={false} onNavigate={go} peekKey={view} />}
      <LoginModal />
      <VersionWatcher />
    </div>
  );
}
