import React, { useEffect, useRef, useState } from "react";
import { ThemeEditor } from "./ThemeEditor";
const args = new URLSearchParams(location.search);
const member = crypto.randomUUID();
const locksMap = {
  layout: "布局",
  crop: "照片裁切",
  type: "字形",
  color: "颜色",
  spacing: "间距",
};
const properties = {
  padding: "内边距",
  gap: "元素间距",
  "border-radius": "圆角",
  color: "文字颜色",
  "background-color": "背景颜色",
  "font-family": "字体",
  "font-size": "字号",
  "stroke-width": "图标线宽",
  "border-style": "边框样式",
  "box-shadow": "阴影",
  "flex-direction": "排列方向",
};
function describeChange(change) {
  const [address, value] = String(change).split(" → ");
  if (!value) return change;
  const property = address.split(" · ").at(-1);
  const label =
    properties[property] ||
    {
      display: "布局方式",
      "grid-template-columns": "分栏比例",
      "align-items": "垂直对齐",
      "font-weight": "字重",
    }[property] ||
    property;
  const readable = { grid: "网格", center: "居中" }[value] || value;
  return label + " " + readable;
}
async function request(path, body) {
  const res = await fetch(
    "/api/studio/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (!res.headers.get("content-type")?.includes("json"))
    throw Error("本地服务尚未就绪");
  const data = await res.json();
  if (!res.ok || data.error) throw Error(data.error || res.statusText);
  return data;
}
function Screen({
  project,
  version,
  width,
  mode,
  frameRef,
  full,
  pagePath,
  reportPage,
}) {
  const box = useRef();
  const [size, setSize] = useState([640, 460]);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setSize([entry.contentRect.width, entry.contentRect.height]),
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  const home = new URL(project.route, location.href);
  let url = home;
  if (pagePath?.startsWith("/") && !pagePath.startsWith("//")) {
    const candidate = new URL(pagePath, location.href);
    if (
      candidate.origin === home.origin &&
      !candidate.pathname.startsWith("/api/") &&
      !candidate.pathname.startsWith("/workbench/studio/")
    )
      url = candidate;
  }
  url.searchParams.set("studioVersion", version.id);
  url.searchParams.set("studioProject", project.id);
  const nativeWidth = full ? size[0] : width;
  const scale = Math.min(1, size[0] / nativeWidth);
  return (
    <div className="screen">
      <strong>版本 {version.label || version.id}</strong>
      <div className="window" ref={box}>
        <iframe
          title={"可操作预览 " + version.id}
          src={url.href}
          ref={frameRef}
          onLoad={(e) => {
            const host = e.currentTarget.contentWindow;
            let doc, here;
            try {
              doc = host.document;
              here = new URL(host.location.href);
            } catch {
              return;
            }
            if (here.origin !== url.origin) return;
            if (
              here.searchParams.get("studioProject") !== project.id ||
              here.searchParams.get("studioVersion") !== version.id
            ) {
              here.searchParams.set("studioProject", project.id);
              here.searchParams.set("studioVersion", version.id);
              host.history.replaceState(host.history.state, "", here.href);
            }
            if (
              !doc.querySelector("style[data-studio-preview]") &&
              doc.body &&
              !doc.querySelector("script[data-studio-navigation]")
            ) {
              const script = doc.createElement("script");
              script.type = "module";
              script.src = "/workbench/sdk/resume-page.js";
              script.dataset.studioNavigation = "";
              doc.body.append(script);
            }
            here.searchParams.delete("studioVersion");
            here.searchParams.delete("studioProject");
            reportPage?.(here.pathname + here.search + here.hash);
            host.postMessage({ studio: "mode", mode }, url.origin);
          }}
          style={{
            width: nativeWidth,
            height: size[1] / scale,
            transform: "scale(" + scale + ")",
            marginLeft: Math.max(0, (size[0] - nativeWidth) / 2),
          }}
        />
      </div>
    </div>
  );
}
export function Studio({ pid, nativeHost }) {
  const recoveryKey = "ui-lab:apply-panel:" + pid;
  const [resumeApply] = useState(() =>
    performance.getEntriesByType("navigation")[0]?.type === "reload" &&
    sessionStorage.getItem(recoveryKey) === (args.get("version") || "")
  );
  const [state, S] = useState(),
    [failure, F] = useState(""),
    [id, I] = useState(args.get("version") || ""),
    [tab, T] = useState(resumeApply ? "应用" : "抽 UI"),
    [pagePath, setPagePath] = useState(args.get("page") || ""),
    [toolsOpen, setToolsOpen] = useState(resumeApply || args.get("showTools") === "1"),
    [panel, setPanel] = useState(resumeApply ? "应用" : null),
    [paused, setPaused] = useState(false),
    [rect, setRect] = useState(null),
    [pin, setPin] = useState(null),
    [mode, M] = useState(args.get("showTools") === "1" ? "pick" : "browse"),
    [target, G] = useState(null),
    [amount, A] = useState(42),
    [locks, L] = useState([]),
    [protectedTargets, setProtectedTargets] = useState([]),
    [intent, D] = useState(""),
    [components, setComponents] = useState([]),
    [referenceComponentId, setReference] = useState(""),
    [source, O] = useState("library"),
    [narrow, N] = useState(
      () => window.matchMedia("(max-width:600px)").matches,
    ),
    [compare, C] = useState(""),
    [onlySaved, setOnlySaved] = useState(false),
    [notice, Q] = useState(""),
    [busy, B] = useState(false),
    [note, U] = useState(""),
    [reply, R] = useState({}),
    [include, H] = useState({}),
    [property, P] = useState("padding"),
    [value, V] = useState("16px"),
    [filter, J] = useState("当前版本"),
    [peers, E] = useState([]);
  useEffect(() => {
    if (toolsOpen && panel === "应用") sessionStorage.setItem(recoveryKey, id);
    else sessionStorage.removeItem(recoveryKey);
  }, [toolsOpen, panel, id, recoveryKey]);
  useEffect(() => {
    let active = true;
    request("components").then(data => {
      const list = Array.isArray(data) ? data : data.components || data.items;
      if (active && Array.isArray(list)) {
        const labels = new Map((data.categories || []).map(c => [c.id, c.zhLabel]));
        setComponents(list.map(item => ({ ...item, categoryLabel: labels.get(item.category) || item.category })));
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const reference = components.find(item => item.id === referenceComponentId);
  useEffect(() => { U(""); }, [target?.selector, id, pin, panel]);
  const controls = useRef({});
  const rail = useRef(),
    frame = useRef(),
    second = useRef(),
    seq = useRef(0),
    cursor = useRef(0),
    pendingLocate = useRef(null),
    pendingAnchor = useRef(null),
    pendingDraw = useRef(null),
    acting = useRef(false),
    mounted = useRef(true);
  async function refresh() {
    const n = ++seq.current;
    const next = await request("state?project=" + encodeURIComponent(pid));
    if (mounted.current && n === seq.current) {
      S(next);
      F("");
    }
    return next;
  }
  useEffect(() => {
    mounted.current = true;
    let timer;
    async function poll() {
      try {
        await refresh();
      } catch (e) {
        if (mounted.current) F(e.message);
      }
      if (mounted.current) timer = setTimeout(poll, 1500);
    }
    poll();
    return () => {
      mounted.current = false;
      clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => Q(""), 4500);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  const versions = state?.versions || [],
    v =
      versions.find((x) => x.id === id) ||
      versions.find((x) => x.id === state?.base) ||
      versions[0],
    project = state?.projects?.find((x) => x.id === pid),
    other = versions.find((x) => x.id === compare);
  const inline = Boolean(nativeHost && !other && (!pagePath || pagePath === project?.route));
  const hostWindow = () => inline ? window : frame.current?.contentWindow;
  useEffect(() => {
    if (nativeHost) nativeHost.present(inline ? v : null);
  }, [nativeHost, inline, v?.id, v?.css]);
  useEffect(() => {
    const job = state?.jobs?.find((j) => j.id === pendingDraw.current);
    if (!job || job.status === "running") return;
    pendingDraw.current = null;
    if (job.result && v?.id === job.version) {
      choose(job.result);
      Q("Codex 候选 " + job.result + " 已就绪");
    }
  }, [state, v?.id]);
  useEffect(() => {
    const basis = v;
    if (basis) {
      L(basis.locks || []);
      setProtectedTargets(basis.protectedTargets || []);
    }
  }, [v?.id]);
  useEffect(() => {
    const container = rail.current;
    const active = container?.querySelector('[aria-pressed="true"]');
    if (!active) return;
    const left = active.offsetLeft;
    if (
      left < container.scrollLeft ||
      left + active.clientWidth > container.scrollLeft + container.clientWidth
    )
      container.scrollLeft = left;
  }, [v?.id, onlySaved]);
  function recoverPage(route) {
    if (inline || !route || !project) return;
    const next = new URL(route, location.href),
      home = new URL(project.route, location.href);
    if (
      next.origin !== home.origin ||
      next.pathname.startsWith("/api/") ||
      next.pathname.startsWith("/workbench/studio/")
    )
      return;
    const path = next.pathname + next.search + next.hash;
    const url = new URL(location.href);
    if (path === project.route) url.searchParams.delete("page");
    else url.searchParams.set("page", path);
    history.replaceState(null, "", url);
  }
  function post(data) {
    if (project)
      hostWindow()?.postMessage(
        data,
        new URL(project.route, location.href).origin,
      );
  }
  function openPanel(name) {
    setToolsOpen(true);
    setPin(null);
    setPanel(name);
    M(name === "抽 UI" && !target ? "pick" : "browse");
    if (["抽 UI", "批注", "应用"].includes(name)) T(name);
  }
  function shortcut(key) {
    if (key === "KeyA") {
      const next = !toolsOpen;
      setToolsOpen(next);
      setPanel(null);
      setPin(null);
      M(next ? "pick" : "browse");
      if (!next) {
        setPaused(false);
        C("");
        setRect(null);
        G(null);
      }
    } else if (key === "KeyD") {
      openPanel("抽 UI");
    }
  }
  controls.current = { shortcut, mode, paused, target, toolsOpen };
  useEffect(() => {
    function onKey(e) {
      if (e.altKey && !e.repeat && ["KeyA", "KeyD"].includes(e.code)) {
        e.preventDefault();
        controls.current.shortcut(e.code);
      }
      if (e.key === "Escape") {
        setPanel(null);
        setPin(null);
        M("browse");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toolsOpen]);
  useEffect(() => {
    post({ studio: "playback", paused });
  }, [paused, v?.id, inline]);
  useEffect(() => {
    post({ studio: "mode", mode, toolsVisible: toolsOpen });
  }, [mode, toolsOpen, v?.id, inline]);
  useEffect(() => {
    if (!v || !project) return;
    let live = true;
    let position = { target: null };
    const publish = () =>
      request("presence", {
        project: pid,
        version: v.id,
        member,
        ...position,
      }).catch(() => {});
    publish();
    const heartbeat = setInterval(publish, 3500);
    function receive(e) {
      if (
        e.source !== hostWindow() ||
        e.origin !== new URL(project.route, location.href).origin
      )
        return;
      const data = e.data;
      if (data?.version && data.version !== v.id) return;
      if (data?.studio === "route" || data?.studio === "ready")
        recoverPage(data.route);
      if (data?.studio === "shortcut") {
        controls.current.shortcut(data.key);
        return;
      }
      if (data?.studio === "error") {
        Q(data.message);
        return;
      }
      if (data?.studio === "ready") {
        post({ studio: "mode", mode: controls.current.mode, toolsVisible: controls.current.toolsOpen });
        post({ studio: "playback", paused: controls.current.paused });
        post({ studio: "selection", target: controls.current.target });
      }
      if (data?.studio === "anchor") {
        setRect(data.rect);
        return;
      }
      if (data?.studio === "ready" && pendingLocate.current) {
        post({ studio: "locate", target: pendingLocate.current });
        pendingLocate.current = null;
      }
      if (data?.studio === "located" && !data.found)
        Q("原位置无法唯一确定，请在原批注上点「重新指认」。");
      if (data?.studio === "target") {
        if (pendingAnchor.current) {
          const id = pendingAnchor.current;
          pendingAnchor.current = null;
          act("reanchor", { id, target: data.target }, () =>
            Q("已更新批注位置"),
          );
        }
        G(data.target);
        setRect(data.rect || null);
        setToolsOpen(true);
        if (data.mode === "comment") {
          setPanel(null);
          setPin(data.point || { x: innerWidth / 2, y: innerHeight / 2 });
        } else {
          T("抽 UI");
          setPanel("抽 UI");
        }
        M("browse");
        if (data.mode === "comment") T("批注");
      }
      if (data?.studio === "doc" && project.doc)
        window.open(project.doc, "_blank", "noopener");
      if (data?.studio === "cursor" && Date.now() - cursor.current > 120) {
        cursor.current = Date.now();
        position = { target: data.target, x: data.x, y: data.y };
        publish();
      }
    }
    async function presence() {
      try {
        const r = await request(
          "presence?project=" +
            encodeURIComponent(pid) +
            "&version=" +
            encodeURIComponent(v.id),
        );
        if (!live) return;
        const list = (r.peers || r).filter((x) => x.member !== member);
        E(list);
        post({ studio: "peers", peers: list });
      } catch {}
    }
    window.addEventListener("message", receive);
    const timer = setInterval(presence, 550);
    return () => {
      live = false;
      clearInterval(heartbeat);
      window.removeEventListener("message", receive);
      clearInterval(timer);
    };
  }, [v?.id, project?.route, inline]);
  async function act(action, body, after) {
    if (acting.current) return;
    acting.current = true;
    B(true);
    try {
      const result = await request(action, { project: pid, ...body });
      await refresh();
      after?.(result);
    } catch (e) {
      Q(e.message);
    } finally {
      acting.current = false;
      B(false);
    }
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      Q("已复制");
    } catch (e) {
      Q(e.message);
    }
  }
  function choose(id) {
    pendingAnchor.current = null;
    if (!versions.find((x) => x.id === id)?.favorite) setOnlySaved(false);
    setPagePath(new URL(location.href).searchParams.get("page") || "");
    I(id);
    M("browse");
    setPin(null);
    const url = new URL(location.href);
    url.searchParams.set("project", pid);
    url.searchParams.set("version", id);
    history.replaceState(null, "", url);
  }
  function inspectHostLock(fields) {
    const host = hostWindow();
    if (!host) return Promise.reject(Error("预览尚未就绪"));
    const channel = new MessageChannel(), id=crypto.randomUUID();
    return new Promise((resolve,reject)=>{
      const finish = (value,error) => {
        clearTimeout(timer);channel.port1.close();
        if(error)reject(Error(error));else resolve(value);
      };
      const timer=setTimeout(()=>finish(null,"宿主 SDK 未响应锁定检查，请核对宿主连接和 SDK 版本。"),3000);
      channel.port1.onmessage=({data})=>{
        if(data?.id!==id)return;
        if(host!==hostWindow() || new URLSearchParams(location.search).get("version")!==currentQueryVersion)
          return finish(null,"当前预览已切换，请重试。");
        finish(data,data.error);
      };
      const currentQueryVersion=new URLSearchParams(location.search).get("version");
      host.postMessage({studio:"inspectLock",project:pid,version:v.id,id,...fields},new URL(project.route,location.href).origin,[channel.port2]);
    });
  }
  function checkProtected(selector, regions) {
    if (!regions.length) return;
    const doc = inline ? document : frame.current?.contentDocument;
    if (!doc) return inspectHostLock({selector,regions});
    const hits = [...doc.querySelectorAll(selector)];
    for (const region of regions) {
      const matches = doc.querySelectorAll(region.selector);
      if (matches.length !== 1)
        throw Error("锁定区域已失去唯一位置，请重新指认");
      if (
        hits.some((hit) => hit.contains(matches[0]) || matches[0].contains(hit))
      )
        throw Error(
          "所选范围与锁定区域「" + region.label + "」重叠，请更换范围或解锁。",
        );
    }
  }
  async function tune(fields) {
    const regions = v.protectedTargets || [];
    try {
      await checkProtected(fields.scope || project.area, regions);
    } catch (e) {
      Q(e.message);
      return;
    }
    act("tune", { parent: v.id, scopeTarget: target, ...fields }, (r) =>
      choose(r.id),
    );
  }
  function togglePick(next) {
    pendingAnchor.current = null;
    M(mode === next ? "browse" : next);
  }
  if (!state || !v || !project)
    return nativeHost && !failure ? null : (
      <main className="wrap">
        <h1>抽卡工作台</h1>
        <p role="status">{failure || "正在打开本地项目…"}</p>
      </main>
    );
  const comments = state.comments || [],
    current = comments.filter((x) => x.version === v.id),
    scope = target?.selector || "",
    selected = current.filter((x) => include[x.id] !== false);
  const base = v;
  const share = new URL(location.href);
  share.searchParams.set("project", pid);
  share.searchParams.set("version", v.id);
  const themePage =
    project.themeRoute ||
    (pid === "portrait"
      ? project.route
      : null);
  const themePreview = themePage ? new URL(themePage, location.href) : null;
  if (themePreview) {
    themePreview.searchParams.set("studioVersion", v.id);
    themePreview.searchParams.set("studioProject", pid);
  }
  const stepVersion = (direction) => {
    const index = versions.findIndex((x) => x.id === v.id) + direction;
    if (versions[index]) choose(versions[index].id);
  };
  const index = versions.findIndex((x) => x.id === v.id);
  const at = (x, y) => ({
    left: Math.max(8, Math.min(innerWidth - 44, x)),
    top: Math.max(8, Math.min(innerHeight - 80, y)),
  });
  return (
    <div
      className={"desktop-studio" + (toolsOpen ? " tools-open" : "")}
      data-native={inline || undefined}
      data-panel={panel || ""}
    >
      <header className="top">
        <a className="studio-brand" href="/workbench/" aria-label="UI Lab 首页">
          <span className="mark">u</span>UI Lab
        </a>
        <nav className="row" aria-label="设计工具">
          <a href="/workbench/connect/">接入项目</a>
          <a href="/workbench/motion/">从参考复刻</a>
          <a href="/workbench/terms/">查动效</a>
        </nav>
      </header>
      <main className="wrap">
        <div className="heading">
          <h1>抽卡工作台</h1>
          <div className="row">
            <select
              aria-label="切换项目"
              value={pid}
              onChange={(e) => location.assign("?project=" + e.target.value)}
            >
              {state.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button onClick={() => copy(share.href)}>
              邀请协作{peers.length ? " · " + (peers.length + 1) : ""}
            </button>
          </div>
        </div>
        {failure && <p role="alert">本地服务连接中断 · {failure} · 正在重连</p>}
        <div className="layout">
          <section>
            <div className="viewer">
              <div className="tools">
                <button
                  className={mode === "pick" ? "on" : ""}
                  onClick={() => togglePick("pick")}
                >
                  {mode === "pick" ? "请点选预览元素" : "选元素"}
                </button>
                <button
                  className={mode === "comment" ? "on" : ""}
                  onClick={() => {
                    T("批注");
                    togglePick("comment");
                  }}
                >
                  留批注
                </button>
                <button
                  className={narrow ? "on" : ""}
                  onClick={() => N(!narrow)}
                >
                  {narrow ? "窄屏 · 390" : "宽屏 · 960"}
                </button>
                <a
                  className="btn right"
                  href={project.route}
                  target="_blank"
                  rel="noreferrer"
                >
                  打开原页 ↗
                </a>
              </div>
              <div className="screens">
                {other && other.id !== v.id && (
                  <Screen
                    project={project}
                    version={other}
                    width={narrow ? 390 : 960}
                    mode="browse"
                    frameRef={second}
                  />
                )}
                {!inline && <Screen
                  project={project}
                  pagePath={pagePath}
                  reportPage={recoverPage}
                  full={!other}
                  version={v}
                  width={narrow ? 390 : 960}
                  mode={mode}
                  frameRef={frame}
                />}
              </div>
            </div>
            <div className="versions">
              <div className="heading" style={{ marginBottom: 10 }}>
                <h2>
                  候选版本{" "}
                  <span className="version-count">{versions.length}</span>
                </h2>
                {versions.length > 1 && (
                  <button
                    className={onlySaved ? "on" : ""}
                    aria-pressed={onlySaved}
                    onClick={() => setOnlySaved(!onlySaved)}
                  >
                    只看收藏
                  </button>
                )}
                {versions.length > 7 && (
                  <select
                    aria-label="跳转版本"
                    value={v.id}
                    onChange={(e) => choose(e.target.value)}
                  >
                    {versions.map((x) => (
                      <option key={x.id} value={x.id}>
                        跳到 {x.id}
                        {x.favorite ? " ★" : ""}
                      </option>
                    ))}
                  </select>
                )}
                <select
                  aria-label="并排对照"
                  value={compare}
                  onChange={(e) => C(e.target.value)}
                >
                  <option value="">单版预览</option>
                  {versions
                    .filter((x) => x.id !== v.id)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        对照 {x.label || x.id}
                      </option>
                    ))}
                </select>
              </div>
              <div className="version-rail" ref={rail}>
                {onlySaved && !versions.some((x) => x.favorite) && (
                  <p className="sub">还没有收藏的版本。</p>
                )}
                {versions
                  .filter((x) => !onlySaved || x.favorite)
                  .map((x) => (
                    <button
                      key={x.id}
                      className={"version " + (v.id === x.id ? "on" : "")}
                      aria-pressed={v.id === x.id}
                      onClick={() => choose(x.id)}
                    >
                      <b>
                        {x.label || x.id}
                        {x.favorite ? " ★" : ""}
                      </b>
                      <small>
                        {x.id === state.base
                          ? "抽卡起点"
                          : {
                              codex: "Codex 创作",
                              library: "组件组合",
                              manual: "手动调整",
                              tune: "手动调整",
                            }[x.source] || "原始版本"}
                      </small>
                      {x.referenceComponent && <small>参考 · {x.referenceComponent.zhName || x.referenceComponent.name || x.referenceComponent.id}</small>}
                    </button>
                  ))}
              </div>
            </div>
          </section>
          <aside className="panel">
            <button
              className="close-panel"
              aria-label="收起面板"
              onClick={() => setPanel(null)}
            >
              ×
            </button>
            <nav className="tabs">
              {["抽 UI", "批注", "应用"].map((t) => (
                <button
                  key={t}
                  className={t === tab ? "on" : ""}
                  onClick={() => T(t)}
                >
                  {t}
                  {t === "批注" && current.length ? " " + current.length : ""}
                </button>
              ))}
            </nav>
            {tab === "抽 UI" && (
              <>
                <h2>基于 {base.label || base.id} 抽卡</h2>
                <details>
                  <summary>更换起点</summary>
                  <button
                    disabled={busy}
                    onClick={() =>
                      act("baseCurrent", {}, (r) => {
                        if (r.id) choose(r.id);
                        Q("已从原页源码读取起点");
                      })
                    }
                  >
                    以当前原页为起点
                  </button>
                </details>
                <label className="field">
                  想怎么改？
                  <textarea
                    value={intent}
                    onChange={(e) => D(e.target.value)}
                    placeholder="例如，让图注更容易读"
                  />
                </label>
                <div className="row">
                  范围 · {target?.label || "整页"}
                  {target && <button onClick={() => G(null)}>改为整页</button>}
                </div>
                <label className="field">
                  变化幅度 · {amount} ·{" "}
                  {amount === 0
                    ? "保持原样"
                    : amount < 34
                      ? "微调"
                      : amount < 67
                        ? "换个做法"
                        : "大胆探索"}
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={amount}
                    onChange={(e) => A(+e.target.value)}
                  />
                </label>
                <label className="field">
                  候选来源
                  <select value={source} onChange={(e) => O(e.target.value)}>
                    <option value="library">已有组件组合</option>
                    <option value="codex">Codex 创作</option>
                  </select>
                </label>
                <label className="field">
                  参考组件库
                  <select value={referenceComponentId} onChange={e => setReference(e.target.value)}>
                    <option value="">不指定（按当前页面风格）</option>
                    {Array.from(new Set(components.map(item => item.categoryLabel))).map(category => (
                      <optgroup key={category} label={category}>
                        {components.filter(item => item.categoryLabel === category).map(item => (
                          <option key={item.id} value={item.id}>{item.zhName || item.name}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                {reference && <a href={reference.demo || `/components/${reference.id}/demo.html`} target="_blank" rel="noreferrer">预览参考 ↗</a>}
                <p className="field">锁住喜欢的部分</p>
                <div className="locks">
                  {Object.entries(locksMap).map(([key, label]) => (
                    <label key={key}>
                      <input
                        type="checkbox"
                        checked={locks.includes(key)}
                        onChange={() =>
                          L(
                            locks.includes(key)
                              ? locks.filter((x) => x !== key)
                              : [...locks, key],
                          )
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <div className="protected-targets">
                  {protectedTargets.map((t) => (
                    <button
                      key={t.selector}
                      title={t.selector}
                      onClick={() =>
                        setProtectedTargets(
                          protectedTargets.filter(
                            (x) => x.selector !== t.selector,
                          ),
                        )
                      }
                    >
                      解锁 · {t.label}
                    </button>
                  ))}
                  {target && (
                    <button
                      disabled={protectedTargets.some(
                        (t) => t.selector === target.selector,
                      )}
                      onClick={async () => {
                        try {
                          const answer=await inspectHostLock({target});
                          if(controls.current.target?.selector!==target.selector)return;
                          if(!target.stable || answer.count!==1 || !answer.found) {
                            Q("请选择带唯一标识的组件或区域。");return;
                          }
                          setProtectedTargets(list=>list.some(t=>t.selector===target.selector)?list:[...list,target]);
                        }catch(e){Q(e.message);return;}
                        G(null);
                      }}
                    >
                      锁定此区域
                    </button>
                  )}
                </div>
                <p>
                  <button
                    className="primary grow"
                    disabled={busy}
                    onClick={async () => {
                      try {
                        if (scope && amount > 0)
                          await checkProtected(scope, protectedTargets);
                      } catch (e) {
                        Q(e.message);
                        return;
                      }
                      act(
                        "draw",
                        {
                          parent: base.id,
                          amount,
                          locks,
                          protectedTargets,
                          scopeTarget: target,
                          scope,
                          source,
                          referenceComponentId: referenceComponentId || undefined,
                          intent,
                        },
                        (r) => {
                          if (r.id && (source === "library" || amount === 0))
                            choose(r.id);
                          else pendingDraw.current = r.id;
                          Q(
                            source === "codex"
                              ? "已提交 Codex 创作"
                              : "候选已生成",
                          );
                        },
                      );
                    }}
                  >
                    {busy ? "正在处理…" : "抽一个版本"}
                  </button>
                </p>
                <hr />
                <h2>正在看 {v.label || v.id}</h2>
                {v.parent && (
                  <p className="sub">
                    来自 {v.parent} ·{" "}
                    {["manual", "tune"].includes(v.source)
                      ? "手动调整"
                      : "幅度 " + v.amount}
                    {v.locks.length
                      ? " · 已锁 " +
                        v.locks.map((k) => locksMap[k] || k).join("、")
                      : ""}
                  </p>
                )}
                {v.changes?.length > 0 && (
                  <details className="note">
                    <summary>本轮改了 {v.changes.length} 项</summary>
                    <ul>
                      {v.changes.map((c, i) => (
                        <li key={i}>{describeChange(c)}</li>
                      ))}
                    </ul>
                  </details>
                )}
                <div className="row">
                  <button
                    disabled={busy || v.id === state.base}
                    onClick={() =>
                      act("base", { version: v.id }, () =>
                        Q("已设为项目默认起点"),
                      )
                    }
                  >
                    设为默认起点
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => act("favorite", { version: v.id })}
                  >
                    {v.favorite ? "★ 已收藏" : "☆ 收藏"}
                  </button>
                </div>
                <details>
                  <summary>主题与手调</summary>
                  <ThemeEditor
                    hostFrame={frame}
                    scope={scope}
                    project={project}
                    version={v.id}
                    busy={busy}
                    validate={(selector) =>
                      checkProtected(selector, v.protectedTargets || [])
                    }
                    onSave={tune}
                  />
                  <label className="field">
                    属性
                    <select
                      aria-label="属性"
                      value={property}
                      onChange={(e) => P(e.target.value)}
                    >
                      {Object.entries(properties).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    CSS 值
                    <input value={value} onChange={(e) => V(e.target.value)} />
                  </label>
                  {value.trim() && !CSS.supports(property, value) && (
                    <p role="status" className="sub">
                      这个值无法用于{properties[property]}。
                    </p>
                  )}
                  <div className="row">
                    <button
                      disabled={busy || !CSS.supports(property, value)}
                      onClick={() => tune({ scope, property, value })}
                    >
                      保存手调版
                    </button>
                    <button onClick={() => copy(v.css || "")}>复制 CSS</button>
                    <button
                      onClick={() =>
                        act("rules", { version: v.id }, () =>
                          Q("已导出设计约定"),
                        )
                      }
                    >
                      导出设计约定
                    </button>
                    <a
                      className="btn"
                      href={project.doc}
                      target="_blank"
                      rel="noreferrer"
                    >
                      组件文档 ↗
                    </a>
                    {themePreview && (
                      <a
                        className="btn"
                        href={themePreview.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        在另一页预览主题 ↗
                      </a>
                    )}
                  </div>
                </details>
              </>
            )}
            {tab === "批注" && (
              <>
                <h2>页面批注</h2>
                <button onClick={() => togglePick("comment")}>
                  {target?.label || "在网页上指认元素"}
                </button>
                <label className="field">
                  对 {v.label || v.id} 的意见
                  <textarea
                    value={note}
                    onChange={(e) => U(e.target.value)}
                    placeholder="指出想修改的地方"
                  />
                </label>
                <button
                  className="primary"
                  disabled={busy || !target || !note.trim()}
                  onClick={() =>
                    act(
                      "comment",
                      {
                        version: v.id,
                        target,
                        route:
                          new URL(location.href).searchParams.get("page") ||
                          project.route,
                        text: note,
                      },
                      () => U(""),
                    )
                  }
                >
                  保存批注
                </button>
                <hr />
                <select
                  value={filter}
                  aria-label="筛选批注"
                  onChange={(e) => J(e.target.value)}
                >
                  {["当前版本", "所有版本", "待复查"].map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
                {comments
                  .filter(
                    (c) =>
                      filter === "所有版本" ||
                      (filter === "当前版本"
                        ? c.version === v.id
                        : c.status === "待复查"),
                  )
                  .map((c) => (
                    <article key={c.id}>
                      <strong>
                        {c.target.label} · {c.version}
                      </strong>
                      <p>{c.text}</p>
                      {c.replies.map((r, i) => (
                        <p key={i}>↳ {r}</p>
                      ))}
                      <div className="row">
                        <button
                          onClick={() => {
                            if (
                              c.version !== v.id ||
                              (c.route || project.route) !==
                                (new URL(location.href).searchParams.get(
                                  "page",
                                ) || project.route)
                            ) {
                              choose(c.version);
                              setPagePath(c.route || project.route);
                              pendingLocate.current = c.target;
                            } else post({ studio: "locate", target: c.target });
                          }}
                        >
                          定位
                        </button>
                        {v.id === c.version && (
                          <button
                            onClick={() => {
                              pendingAnchor.current = c.id;
                              M("pick");
                              Q("请在预览中点击这条批注的新位置");
                            }}
                          >
                            重新指认
                          </button>
                        )}
                        <button
                          onClick={() =>
                            copy(
                              JSON.stringify(
                                { project: pid, route: project.route, ...c },
                                null,
                                2,
                              ),
                            )
                          }
                        >
                          复制
                        </button>
                        <button
                          onClick={() =>
                            act("status", {
                              id: c.id,
                              status: c.status === "待复查" ? "开放" : "待复查",
                            })
                          }
                        >
                          {c.status === "待复查" ? "取消待复查" : "待复查"}
                        </button>
                      </div>
                      <label className="field">
                        回复
                        <input
                          value={reply[c.id] || ""}
                          onChange={(e) =>
                            R({ ...reply, [c.id]: e.target.value })
                          }
                        />
                      </label>
                      <button
                        disabled={!reply[c.id]?.trim() || busy}
                        onClick={() =>
                          act("reply", { id: c.id, text: reply[c.id] }, () =>
                            R({ ...reply, [c.id]: "" }),
                          )
                        }
                      >
                        提交回复
                      </button>
                    </article>
                  ))}
                <p>
                  <button
                    onClick={() =>
                      copy(
                        JSON.stringify(
                          { project: pid, route: project.route, comments },
                          null,
                          2,
                        ),
                      )
                    }
                  >
                    复制整批报告
                  </button>
                </p>
              </>
            )}
            {tab === "应用" && (
              <>
                <h2>应用 {v.label || v.id} 到项目</h2>
                <p className="sub">
                  {project.name} · {project.route}
                </p>
                <p>随方案交给 Codex 的批注</p>
                {current.length ? (
                  current.map((c) => (
                    <label className="field" key={c.id}>
                      <input
                        type="checkbox"
                        checked={include[c.id] !== false}
                        onChange={() =>
                          H({ ...include, [c.id]: include[c.id] === false })
                        }
                      />
                      {c.text}
                    </label>
                  ))
                ) : (
                  <p className="sub">这版还没有批注。</p>
                )}
                <button
                  className="primary grow"
                  disabled={busy}
                  onClick={() =>
                    act(
                      "apply",
                      { version: v.id, comments: selected.map((c) => c.id) },
                      () => Q("已提交应用任务"),
                    )
                  }
                >
                  应用到项目
                </button>
              </>
            )}
            {(state.jobs || []).length > 0 && (
              <>
                <hr />
                <h2>运行记录</h2>
                {state.jobs
                  .slice()
                  .reverse()
                  .map((j) => (
                    <article key={j.id}>
                      <b>
                        {j.type === "apply" ? "应用方案" : "Codex 创作"} ·{" "}
                        {j.version} <code title={j.id}>#{j.id.slice(0,8)}</code>
                      </b>
                      <p>
                        {{
                          running: "运行中",
                          review: "待复查",
                          complete: "完成",
                          cancelled: "已取消",
                          failed: "失败",
                          interrupted: "已中断",
                          conflict: "源码冲突",
                        }[j.status] || j.status}{" "}
                        {j.error}
                      </p>
                      {(j.phase || j.lastEvent) && (
                        <small className="sub">
                          {j.phase || j.lastEvent} ·{" "}
                          {j.updated &&
                            new Date(j.updated).toLocaleTimeString()}
                        </small>
                      )}
                      <details>
                        <summary>
                          {j.type === "apply"
                            ? "固定的应用清单"
                            : "固定的创作清单"}
                        </summary>
                        <p className="sub">
                          reports/workbench-runs/{j.id}/manifest.json
                        </p>
                        <p className="sub">
                          CLI 已取消、失败或中断时，可在当前 Codex 对话接续。
                        </p>
                        <pre>
                          node workbench/server/handoff.mjs {j.id} 产物.css
                        </pre>
                        <button
                          onClick={() =>
                            copy(
                              [
                                "读取本地项目根目录下 reports/workbench-runs/" +
                                  j.id +
                                  "/manifest.json。",
                                j.type === "apply"
                                  ? "应用其中冻结的 " +
                                    j.version +
                                    " 方案，落实选中批注。"
                                  : "依据冻结的 " +
                                    j.version +
                                    " 起点、fields.intent、scope、amount 和 locks 创作新的可操作候选。",
                                "先核对 startingHash。把 basis.css 原样保留在 CSS 开头，在独立产物.css 中追加改动。运行 node workbench/server/handoff.mjs " +
                                  j.id +
                                  " 产物.css 登记结果。",
                                j.type === "apply"
                                  ? "重开原页复查源码差异和交互。"
                                  : "回到工作台打开新候选，在实际页面验证效果。",
                              ].join(" "),
                            )
                          }
                        >
                          复制给当前 Codex 对话
                        </button>
                      </details>
                      {j.type === "draw" && j.result && (
                        <button onClick={() => choose(j.result)}>
                          打开候选 {j.result}
                        </button>
                      )}
                      {j.status === "review" && (
                        <div className="row">
                          <a
                            className="btn"
                            href={project.route}
                            target="_blank"
                            rel="noreferrer"
                          >
                            重开原页复查 ↗
                          </a>
                          <button
                            disabled={busy}
                            onClick={() =>
                              act("review", { id: j.id }, () =>
                                Q("已记录复查完成"),
                              )
                            }
                          >
                            确认复查完成
                          </button>
                        </div>
                      )}
                      <details>
                        <summary>运行输出与源码差异</summary>
                        <pre>
                          {typeof j.log === "string"
                            ? j.log
                            : JSON.stringify(j.log, null, 2)}
                        </pre>
                        <pre>{j.diff}</pre>
                      </details>
                      {["running", "queued"].includes(j.status) && (
                        <button onClick={() => act("cancel", { id: j.id })}>
                          取消任务
                        </button>
                      )}
                      {[
                        "failed",
                        "cancelled",
                        "canceled",
                        "interrupted",
                      ].includes(j.status) && (
                        <button onClick={() => act("retry", { id: j.id })}>
                          重试
                        </button>
                      )}
                    </article>
                  ))}
              </>
            )}
          </aside>
        </div>
      </main>
      {toolsOpen ? (
        <>
          <nav className="workspace-dock" aria-label="工作工具">
            <a href="/workbench/projects/" title="切换项目">
              项目库
            </a>
            <span className="dock-project" title={project.name}>
              {project.name}
            </span>
            <span className="dock-divider" />
            <button
              className={mode === "pick" ? "active" : ""}
              onClick={() => {
                setPanel(null);
                setPin(null);
                M(mode === "pick" ? "browse" : "pick");
              }}
            >
              选元素
            </button>
            <button
              className={mode === "region" ? "active" : ""}
              onClick={() => {
                setPanel(null);
                setPin(null);
                M("region");
              }}
            >
              框选范围
            </button>
            <button
              onClick={() => openPanel("抽 UI")}
              title="Alt+D"
              aria-label="抽卡"
            >
              抽卡 <kbd>D</kbd>
            </button>
            <button
              className={mode === "comment" ? "active" : ""}
              onClick={() => {
                setPanel(null);
                setPin(null);
                M("comment");
              }}
            >
              评论
            </button>
            <button aria-pressed={paused} onClick={() => setPaused(!paused)}>
              {paused ? "继续" : "暂停"}
            </button>
            <button onClick={() => openPanel(panel === "历史" ? null : "历史")}>
              历史 · {v.id}
            </button>
            <button onClick={() => openPanel("批注")}>讨论</button>
            <button onClick={() => openPanel("应用")}>应用</button>
            <button
              onClick={() => openPanel(panel === "项目" ? null : "项目")}
              aria-label="项目选项"
            >
              ···
            </button>
            {state.jobs?.some((j) => j.status === "running") && (
              <button className="live-task" onClick={() => openPanel("应用")}>
                {state.jobs.filter((j) => j.status === "running").at(-1)
                  .phase || "任务进行中"}
              </button>
            )}
            <button className="key-hint" onClick={() => shortcut("KeyA")}>
              Alt+A
            </button>
          </nav>
          {panel === "项目" && (
            <div className="project-menu">
              <b>{project.name}</b>
              <a href="/components/index.html" target="_blank" rel="noreferrer">组件库展厅（68）</a>
              <a href="/workbench/projects/">切换项目</a>
              <a href={project.route} target="_blank" rel="noreferrer">
                独立打开原页 ↗
              </a>
              <a href="/workbench/terms/">动效词库</a>
              <button onClick={() => copy(share.href)}>复制协作链接</button>
            </div>
          )}
          {rect && target && !pin && !other && (
            <div className="anchor-tools">
              <button
                style={at(rect.x - 36, rect.y + rect.height / 2 - 15)}
                aria-label="上一个候选"
                disabled={index <= 0}
                onClick={() => stepVersion(-1)}
              >
                ‹
              </button>
              <button
                style={at(
                  rect.x + rect.width + 4,
                  rect.y + rect.height / 2 - 15,
                )}
                aria-label="下一个候选"
                disabled={index >= versions.length - 1}
                onClick={() => stepVersion(1)}
              >
                ›
              </button>
            </div>
          )}
          {pin && (
            <form
              className="pin-form"
              style={{
                left: Math.max(8, Math.min(innerWidth - 288, pin.x + 10)),
                top: Math.max(8, Math.min(innerHeight - 228, pin.y + 10)),
              }}
              onSubmit={(e) => {
                e.preventDefault();
                if (note.trim())
                  act(
                    "comment",
                    {
                      version: v.id,
                      target,
                      route:
                        new URL(location.href).searchParams.get("page") ||
                        project.route,
                      text: note,
                    },
                    () => {
                      U("");
                      setPin(null);
                      Q("批注已保存");
                    },
                  );
              }}
            >
              <b>
                {target?.label || "页面位置"} · {v.id}
              </b>
              <textarea
                autoFocus
                aria-label="原处评论"
                placeholder="写下对这里的意见…"
                value={note}
                onChange={(e) => U(e.target.value)}
              />
              <div className="row">
                <button type="submit" disabled={busy || !note.trim()}>
                  保存批注
                </button>
                <button type="button" onClick={() => setPin(null)}>
                  取消
                </button>
              </div>
            </form>
          )}
        </>
      ) : (
        <button
          className="workspace-hint"
          title="打开工作工具"
          onClick={() => shortcut("KeyA")}
        >
          <kbd>Alt</kbd> + <kbd>A</kbd> 工作工具
        </button>
      )}
      {notice && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
    </div>
  );
}
