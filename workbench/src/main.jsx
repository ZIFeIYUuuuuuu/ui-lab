import React, { useEffect, useRef, useState } from "react";
import { ThemeEditor } from "./ThemeEditor";
const args = new URLSearchParams(location.search);
const linkedReference = args.get("ref")?.trim() || null;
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
// A new visible period starts immediately. Cancel the previous request and
// timer together so a quick tab switch cannot start a second polling loop.
function pollWhileVisible(delay, callback) {
  let timer, controller;
  async function tick(signal) {
    if (signal.aborted || document.hidden) return;
    await callback(signal);
    if (!signal.aborted && !document.hidden)
      timer = setTimeout(() => tick(signal), delay);
  }
  function stop() {
    clearTimeout(timer);
    controller?.abort();
  }
  function sync() {
    stop();
    if (document.hidden) return;
    controller = new AbortController();
    tick(controller.signal);
  }
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    document.removeEventListener("visibilitychange", sync);
    stop();
  };
}
async function request(path, body, signal) {
  const res = await fetch(
    "/api/studio/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal,
        }
      : { cache: "no-store", signal },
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
function referenceName(item) {
  return item.zhName || item.name || item.id;
}
function referenceSource(item) {
  if (item.styleSource === "stage") return "共享舞台样式";
  if (item.stageColors) return "组件样式 · 舞台底色";
  return item.styleSource === "entry" ? "入口样式" : "组件样式";
}
const ReferencePicker = React.memo(function ReferencePicker({ items, featuredCount, selected, onSelect }) {
  const [pool, setPool] = useState(selected?.featured === false ? "all" : "featured");
  const [query, setQuery] = useState("");
  const matches = (item, range, text) =>
    (range === "all" || item.featured) &&
    [item.id, item.zhName, item.name].some(value => value?.toLowerCase().includes(text.trim().toLowerCase()));
  function filter(range, text) {
    setPool(range);
    setQuery(text);
    if (selected && !matches(selected, range, text)) onSelect("");
  }
  const results = items.filter(item => matches(item, pool, query));
  const groups = Object.groupBy(results, item => item.categoryLabel);
  return (
    <div className="field">
      <div className="row">
        <strong>本次抽卡参考</strong>
        <select aria-label="参考组件范围" style={{ width: "auto", margin: "0 0 0 auto" }}
          value={pool} onChange={e => filter(e.target.value, query)}>
          <option value="featured">精选（{featuredCount}）</option>
          <option value="all">全部（{items.length}）</option>
        </select>
      </div>
      <input type="search" aria-label="搜索参考组件" placeholder="按组件 ID 或中文名搜索"
        value={query} onChange={e => filter(pool, e.target.value)} />
      <select aria-label="本次抽卡参考" value={selected?.id || ""} onChange={e => onSelect(e.target.value)}>
        <option value="">不指定（按当前页面风格）</option>
        {Object.entries(groups).map(([category, items]) => (
          <optgroup key={category} label={category}>
            {items.map(item => (
              <option key={item.id} value={item.id}>
                {referenceName(item)}{item.capabilities?.styleReference === false ? "（仅预览）" : ""}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {query && <small role="status">{results.length ? "匹配 " + results.length + " 项" : "没有匹配项，请换个关键词或切换到全部"}</small>}
      {selected && (
        <div className="row">
          <small>{selected.scene} · {selected.capabilities?.styleReference === false ? "仅预览" : referenceSource(selected)}</small>
          {selected.capabilities?.preview !== false && (
            <a href={selected.demo || `/components/${selected.id}/demo.html`} target="_blank" rel="noreferrer">预览参考 ↗</a>
          )}
        </div>
      )}
    </div>
  );
});

export function Studio({ pid, nativeHost }) {
  const recoveryKey = "ui-lab:apply-panel:" + pid;
  const drawKey = "ui-lab:pending-draw:" + pid;
  const [pendingDraw, setPendingDraw] = useState(() =>
    performance.getEntriesByType("navigation")[0]?.type === "reload"
      ? sessionStorage.getItem(drawKey) : null,
  );
  const [resumeApply] = useState(() =>
    !linkedReference && performance.getEntriesByType("navigation")[0]?.type === "reload" &&
    sessionStorage.getItem(recoveryKey) === (args.get("version") || "")
  );
  const [state, S] = useState(),
    [failure, F] = useState(""),
    [id, I] = useState(args.get("version") || ""),
    [tab, T] = useState(resumeApply ? "应用" : "抽 UI"),
    [pagePath, setPagePath] = useState(args.get("page") || ""),
    [toolsOpen, setToolsOpen] = useState(Boolean(linkedReference) || resumeApply || args.get("showTools") === "1"),
    [panel, setPanel] = useState(linkedReference ? "抽 UI" : resumeApply ? "应用" : null),
    [paused, setPaused] = useState(false),
    [rect, setRect] = useState(null),
    [pin, setPin] = useState(null),
    [mode, M] = useState(args.get("showTools") === "1" ? "pick" : "browse"),
    [target, G] = useState(null),
    [amount, A] = useState(42),
    [locks, L] = useState([]),
    [protectedTargets, setProtectedTargets] = useState([]),
    [intent, D] = useState(""),
    [components, setComponents] = useState(null),
    [catalogAttempt, retryCatalog] = useState(0),
    [catalogError, setCatalogError] = useState(""),
    [referenceDraft, setReference] = useState(linkedReference),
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
      if (!Array.isArray(list)) throw Error("目录格式无效");
      if (!active) return;
      const labels = new Map((data.categories || []).map(c => [c.id, c.zhLabel]));
      setComponents(list.map(item => ({ ...item, categoryLabel: labels.get(item.category) || item.category })));
    }).catch(error => {
      if (active) setCatalogError(error.message);
    });
    return () => { active = false; };
  }, [catalogAttempt]);
  // Keep an incoming draft on reload until the user replaces it or moves on.
  useEffect(() => {
    if (!linkedReference || referenceDraft === linkedReference) return;
    const url = new URL(location.href);
    if (!url.searchParams.has("ref")) return;
    url.searchParams.delete("ref");
    history.replaceState(history.state, "", url);
  }, [referenceDraft]);
  const featuredCount = components?.filter(item => item.featured).length;
  const catalogFailure = catalogError && (
    <div role="alert">
      组件目录加载失败，{catalogError}
      <button onClick={() => { setCatalogError(""); retryCatalog(n => n + 1); }}>重试加载</button>
    </div>
  );
  useEffect(() => { U(""); }, [target?.selector, id, pin, panel]);
  const controls = useRef({});
  const rail = useRef(),
    frame = useRef(),
    second = useRef(),
    seq = useRef(0),
    pendingLocate = useRef(null),
    pendingAnchor = useRef(null),
    acting = useRef(false),
    mounted = useRef(true);
  async function refresh(signal) {
    const n = ++seq.current;
    const next = await request("state?project=" + encodeURIComponent(pid), undefined, signal);
    if (mounted.current && !signal?.aborted && n === seq.current) {
      S(next);
      F("");
    }
    return next;
  }
  useEffect(() => {
    mounted.current = true;
    const stop = pollWhileVisible(1500, async signal => {
      try {
        await refresh(signal);
      } catch (e) {
        if (!signal.aborted) F(e.message);
      }
    });
    return () => {
      mounted.current = false;
      stop();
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
  const previewInline = inline && (toolsOpen || !!id || args.has("project"));
  useEffect(() => {
    if (nativeHost) nativeHost.present(previewInline ? v : null);
  }, [nativeHost, previewInline, v?.id, v?.css]);
  useEffect(() => {
    if (!pendingDraw) {
      sessionStorage.removeItem(drawKey);
      return;
    }
    sessionStorage.setItem(drawKey, pendingDraw);
    const job = state?.jobs?.find((j) => j.id === pendingDraw);
    if (!job || job.status === "running") return;
    setPendingDraw(null);
    if (job.result && v?.id === job.version) {
      choose(job.result);
      Q("Codex 候选 " + job.result + " 已就绪");
    } else if (job.status === "cancelled") Q("已取消创作，可在运行记录重试");
    else if (job.error) Q(job.error);
  }, [state, v?.id, pendingDraw, drawKey]);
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
    let position = { target: null }, cursorTimer;
    function publish(signal) {
      if (document.hidden) return;
      return request("presence", {
        project: pid,
        version: v.id,
        member,
        ...position,
      }, signal).catch(() => {});
    }
    const stopHeartbeat = pollWhileVisible(3500, publish);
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
      if (data?.studio === "cursor") {
        position = { target: data.target, x: data.x, y: data.y };
        cursorTimer ??= setTimeout(() => {
          cursorTimer = undefined;
          publish();
        }, 120);
      }
    }
    async function presence(signal) {
      try {
        const r = await request(
          "presence?project=" +
            encodeURIComponent(pid) +
            "&version=" +
            encodeURIComponent(v.id),
          undefined,
          signal,
        );
        if (signal.aborted) return;
        const list = (r.peers || r).filter((x) => x.member !== member);
        E(list);
        post({ studio: "peers", peers: list });
      } catch {}
    }
    window.addEventListener("message", receive);
    const stopPresence = pollWhileVisible(550, presence);
    return () => {
      stopHeartbeat();
      stopPresence();
      clearTimeout(cursorTimer);
      window.removeEventListener("message", receive);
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
    setReference(null);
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
  const referenceComponentId = referenceDraft ?? v.referenceComponent?.id ?? "";
  const reference = components?.find(item => item.id === referenceComponentId);
  const missingReference = referenceComponentId && !reference;
  const previewOnly = source === "library" && reference?.capabilities?.styleReference === false;
  const referenceHint = referenceDraft && (
    reference ? "本次抽卡参考 · " + referenceName(reference)
      : components ? "找不到参考组件，请重新选择"
      : catalogError ? "参考加载失败，请重试" : "正在加载参考组件…"
  );
  const share = new URL(location.href);
  share.searchParams.delete("ref");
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
                      {x.referenceComponent && <small>本版本参考来源 · {referenceName(x.referenceComponent)}</small>}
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
                <p className="sub">本版本参考来源 · {v.referenceComponent ? referenceName(v.referenceComponent) : "无"}</p>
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
                {components ? (
                  <ReferencePicker key={v.id} items={components} featuredCount={featuredCount}
                    selected={reference} onSelect={setReference} />
                ) : catalogFailure || <p role="status">正在加载组件目录…</p>}
                {missingReference && (
                  <div className="sub">
                    {components ? "参考组件不在目录中，请重新选择。" : "参考组件尚未加载。"}
                    <button onClick={() => setReference("")}>本次不指定参考</button>
                  </div>
                )}
                {previewOnly && <p role="alert">此组件暂无可提取样式，请选择其他参考。</p>}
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
                    disabled={busy || Boolean(amount && (missingReference || previewOnly))}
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
                          referenceComponentId: amount && referenceComponentId ? referenceComponentId : undefined,
                          intent,
                        },
                        (r) => {
                          if (r.id && (source === "library" || amount === 0))
                            choose(r.id);
                          else setPendingDraw(r.id);
                          Q(
                            amount === 0
                              ? "已保留当前样式"
                              : source === "codex"
                              ? (r.reused ? "同一创作任务正在进行" : "已提交 Codex 创作")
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
                      (result) => Q(result.reused ? "已存在相同应用任务，请查看运行记录" : "已提交应用任务"),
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
                      {j.status === "running" && (j.phase || j.lastEvent) && (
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
                        <button onClick={() => act("retry", { id: j.id }, (result) => {
                          if (j.type === "draw") setPendingDraw(result.id);
                        })}>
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
            {referenceHint ? (
              <button
                title={project.name + " · " + referenceHint}
                onClick={() => openPanel("抽 UI")}
                style={{
                  flexShrink: 0, maxWidth: "min(340px, 65vw)", paddingBlock: 2,
                  textAlign: "left", overflow: "hidden", textOverflow: "ellipsis",
                }}
              >
                <span className="dock-project" style={{ display: "block", maxWidth: "100%" }}>{project.name}</span>
                <span role="status">{referenceHint}</span>
              </button>
            ) : (
              <span className="dock-project" title={project.name}>{project.name}</span>
            )}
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
              {/^(portrait|terms|signal|local-[a-f0-9]{16})$/.test(pid)&&<a href={"/workbench/studio/?project=sheet-"+pid}>进入原位抽卡</a>}
              <a href="/components/index.html" target="_blank" rel="noreferrer">组件库展厅{components && `（${featuredCount}）`}</a>
              {catalogFailure}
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
