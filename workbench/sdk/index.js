import { playbackController } from "./playback.js";
// A target is bound to the project, route and version by the workbench.
// Prefer keys supplied by the host. Never guess an index for duplicate controls.
const key = "data-studio-id";
const nameOf = (element) =>
  (
    element.getAttribute("aria-label") ||
    element.getAttribute("alt") ||
    element.innerText ||
    element.title ||
    element.localName
  )
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 100);
const attr = (el, name) =>
  "[" + name + "=" + CSS.escape(el.getAttribute(name)) + "]";
function targetOf(element) {
  const anchor = element.closest("[" + key + "], [id]:not(#root)");
  const prefix =
    anchor &&
    (anchor.hasAttribute(key)
      ? attr(anchor, key)
      : "#" + CSS.escape(anchor.id));
  const tag = element.localName;
  const part = element.hasAttribute("aria-label")
    ? tag + attr(element, "aria-label")
    : element.classList.length
      ? tag + "." + CSS.escape(element.classList[0])
      : tag;
  const selector =
    element === anchor ? prefix : prefix ? prefix + " " + part : part;
  return { selector, label: nameOf(element), stable: element === anchor, tag };
}
function resolve(target) {
  if (!target?.selector) return {};
  let found;
  try {
    found = [...document.querySelectorAll(target.selector)];
  } catch {
    return {};
  }
  if (!target.stable && target.label)
    found = found.filter((el) => nameOf(el) === target.label);
  return { element: found.length === 1 ? found[0] : null, count: found.length };
}
export function connectStudio({
  project,
  appliedCSS = "",
  doc,
  candidateCSS,
  routeKey,
  readySelector,
  parentOrigin = location.origin,
  loadVersion,
  inline = false,
}) {
  const query = new URLSearchParams(location.search);
  if(window.parent!==window&&query.get("uiCompose")==="1"&&query.get("studioProject")==="sheet-"+project&&parentOrigin===location.origin){
    import("./composition.js").then(({composePage})=>composePage({project,appliedCSS,readySelector}));
    return;
  }
  let version = query.get("studioVersion");
  const preview = inline || (version && query.get("studioProject") === project);
  let toolsVisible = true,
    mode = "browse",
    peers = [],
    pointed,
    focused,
    pending,
    raf = 0,
    flashTimer,
    drag = null,
    selected = null,
    focusedPoint = null;
  const setPaused = playbackController();
  const host = document.createElement("div");
  const shadow = host.attachShadow({ mode: "open" });
  host.style.cssText =
    "all:initial;display:block;position:fixed;inset:0;z-index:2147483647;pointer-events:none;";
  const styles = document.createElement("style");
  styles.textContent =
    ":host{pointer-events:none}.ring{position:absolute;box-sizing:border-box;border:1px solid #272727;border-radius:3px;box-shadow:0 0 0 1px #ffffffce}.peer{position:absolute;color:#292929;font:600 12px system-ui;white-space:nowrap}.peer span{padding:3px 6px;border-radius:6px;background:#292929;color:white}.note{position:absolute;bottom:16px;left:12px;max-width:90%;padding:8px 12px;background:#172743;color:white;border-radius:6px;font:14px system-ui}";
  shadow.append(styles);
  const layer = document.createElement("div");
  shadow.append(layer);
  const sheet = document.createElement("style");
  sheet.dataset.studioSheet = project;
  if (preview) sheet.dataset.studioPreview = version;
  document.head.append(sheet);
  function route() {
    const url = new URL(location.href);
    url.searchParams.delete("studioVersion");
    url.searchParams.delete("studioProject");
    if (inline) {
      for (const key of ["project", "version", "showTools", "page"]) url.searchParams.delete(key);
    }
    return url.pathname + url.search + url.hash;
  }
  function send(studio, payload = {}) {
    if (inline || window.parent !== window)
      window.parent.postMessage(
        { studio, project, version, ...payload },
        parentOrigin,
      );
  }
  function message(text) {
    const note = document.createElement("div");
    note.className = "note";
    note.setAttribute("role", "status");
    note.textContent = text;
    shadow.append(note);
    setTimeout(() => note.remove(), 3200);
  }
  function ancestorsOf(element) {
    const ancestors = [];
    for (let n = element?.parentElement; n; n = n.parentElement) {
      if (n.hasAttribute(key)) ancestors.push(attr(n,key));
      else if (n.id) ancestors.push("#"+CSS.escape(n.id));
    }
    return ancestors;
  }
  function inspectLock(data) {
    if (data.target) {
      const count = document.querySelectorAll(data.target.selector).length;
      return {count, found: !!resolve(data.target).element};
    }
    const hits = [...document.querySelectorAll(data.selector)];
    for (const region of data.regions) {
      const matches = document.querySelectorAll(region.selector);
      if (matches.length !== 1 || !resolve(region).element)
        throw Error("锁定区域已失去唯一位置，请重新指认");
      if (hits.some(hit=>hit.contains(matches[0]) || matches[0].contains(hit)))
        throw Error("所选范围与锁定区域「"+region.label+"」重叠，请更换范围或解锁。");
    }
    return {};
  }
  function bounds(target) {
    if (!target) return null;
    const nodes = target.region
      ? [...document.querySelectorAll(target.selector)]
      : [resolve(target).element].filter(Boolean);
    if (!nodes.length) return null;
    const boxes = nodes.map((el) => el.getBoundingClientRect());
    const x = Math.min(...boxes.map((b) => b.left)),
      y = Math.min(...boxes.map((b) => b.top)),
      right = Math.max(...boxes.map((b) => b.right)),
      bottom = Math.max(...boxes.map((b) => b.bottom));
    return { x, y, width: right - x, height: bottom - y };
  }
  function anchor() {
    const rect = bounds(selected);
    if (rect) send("anchor", { rect, target: selected });
  }
  function render() {
    layer.replaceChildren();
    if (!toolsVisible) return;
    const el = (mode !== "browse" && pointed) || focused;
    if (el?.isConnected) {
      const rect = el.getBoundingClientRect();
      const ring = document.createElement("div");
      ring.className = "ring";
      ring.dataset.target = targetOf(el).selector;
      Object.assign(ring.style, {
        left: rect.left + "px",
        top: rect.top + "px",
        width: rect.width + "px",
        height: rect.height + "px",
      });
      layer.append(ring);
    }
    if (focusedPoint && focused?.isConnected) {
      const b = focused.getBoundingClientRect(),
        pin = document.createElement("div");
      pin.textContent = "●";
      pin.style.cssText =
        "position:absolute;color:#191919;background:white;border-radius:50%;padding:2px;font:14px system-ui;transform:translate(-50%,-50%)";
      pin.style.left = b.left + focusedPoint.x * b.width + "px";
      pin.style.top = b.top + focusedPoint.y * b.height + "px";
      layer.append(pin);
    }
    if (drag) {
      const r = document.createElement("div");
      r.style.cssText =
        "position:absolute;border:1px dashed black;background:#83838333";
      Object.assign(r.style, {
        left: Math.min(drag.x, drag.x2) + "px",
        top: Math.min(drag.y, drag.y2) + "px",
        width: Math.abs(drag.x - drag.x2) + "px",
        height: Math.abs(drag.y - drag.y2) + "px",
      });
      layer.append(r);
    }
    for (const peer of peers) {
      const { element } = resolve(peer.target);
      if (!element) continue;
      const rect = element.getBoundingClientRect();
      if (
        !rect.width ||
        !rect.height ||
        !Number.isFinite(peer.x) ||
        !Number.isFinite(peer.y)
      )
        continue;
      const marker = document.createElement("div"),
        label = document.createElement("span");
      marker.className = "peer";
      marker.dataset.target = peer.target.selector;
      marker.setAttribute("aria-label", "协作者光标 · " + peer.target.label);
      marker.style.left = rect.x + peer.x * rect.width + "px";
      marker.style.top = rect.y + peer.y * rect.height + "px";
      label.textContent = peer.name || String(peer.member).slice(0, 12);
      marker.append("➤ ", label);
      layer.append(marker);
    }
  }
  const contentReady = new Promise((resolve) => {
    if (!preview || !readySelector || document.querySelector(readySelector)) {
      resolve(true);
      return;
    }
    const observer = new MutationObserver(() => {
      if (document.querySelector(readySelector)) finish(true);
    });
    const timer = setTimeout(() => finish(false), 20000);
    function finish(found) {
      observer.disconnect();
      clearTimeout(timer);
      resolve(found);
    }
    observer.observe(document.body, { subtree: true, childList: true });
  });
  async function load() {
    if (!preview) {
      sheet.textContent = appliedCSS;
      return;
    }
    let record;
    if (loadVersion) {
      record = await loadVersion(version);
    } else {
    const response = await fetch(
      "/api/studio/state?project=" + encodeURIComponent(project),
    );
    if (!response.ok)
      throw new Error("候选载入失败（" + response.status + "）");
    const state = await response.json();
    record = state.versions.find((item) => item.id === version);
    }
    if (!record) throw new Error("找不到候选 " + version);
    sheet.textContent = candidateCSS ? candidateCSS(record) : record.css;
    if (!(await contentReady))
      throw new Error("宿主组件未能完成加载，请重试。");
    send("ready", { route: routeKey || route() });
  }
  function fromTools(event) {
    return inline && (!version || event.target?.closest?.("[data-studio-tools]"));
  }
  if (preview) {
    document.body.append(host);
    window.addEventListener("hashchange", () =>
      send("route", { route: route() }),
    );
    window.addEventListener("popstate", () =>
      send("route", { route: route() }),
    );
    window.navigation?.addEventListener("currententrychange", () =>
      send("route", { route: route() }),
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (fromTools(event)) return;
        if (
          event.altKey &&
          !event.repeat &&
          (event.code === "KeyA" || event.code === "KeyD")
        ) {
          event.preventDefault();
          event.stopImmediatePropagation();
          send("shortcut", { key: event.code });
        }
      },
      true,
    );
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (fromTools(event)) return;
        if (mode !== "region" || event.button !== 0) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        drag = {
          x: event.clientX,
          y: event.clientY,
          x2: event.clientX,
          y2: event.clientY,
        };
        render();
      },
      true,
    );
    document.addEventListener(
      "pointerup",
      (event) => {
        if (fromTools(event)) return;
        if (!drag) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const r = {
          left: Math.min(drag.x, event.clientX),
          right: Math.max(drag.x, event.clientX),
          top: Math.min(drag.y, event.clientY),
          bottom: Math.max(drag.y, event.clientY),
        };
        drag = null;
        render();
        const nodes = [
          ...document.querySelectorAll(
            '[data-studio-id],button,a,input,img,h1,h2,h3,p,[role="button"]',
          ),
        ].filter((n) => {
          const b = n.getBoundingClientRect();
          return (
            b.width &&
            b.height &&
            b.left >= r.left - 2 &&
            b.right <= r.right + 2 &&
            b.top >= r.top - 2 &&
            b.bottom <= r.bottom + 2 &&
            resolve(targetOf(n)).element === n
          );
        });
        const roots = nodes.filter(
            (n) => !nodes.some((parent) => parent !== n && parent.contains(n)),
          ),
          selector = roots.map((n) => targetOf(n).selector).join(",");
        if (!selector || selector.length > 500) {
          message("请框住完整且可识别的组件，或缩小范围。");
          return;
        }
        selected = {
          selector,
          region: true,
          label:
            roots.length === 1
              ? nameOf(roots[0])
              : "框选 " + roots.length + " 个对象",
          stable: roots.length === 1 && targetOf(roots[0]).stable,
        };
        send("target", {
          target: {...selected, ancestors: roots.length === 1 ? ancestorsOf(roots[0]) : []},
          mode: "region",
          rect: bounds(selected),
        });
      },
      true,
    );
    document.addEventListener(
      "pointercancel",
      () => {
        drag = null;
        render();
      },
      true,
    );
    document.addEventListener(
      "pointermove",
      (event) => {
        if (fromTools(event)) return;
        if (!toolsVisible || !(event.target instanceof Element) || event.target === host) return;
        if (drag) {
          drag.x2 = event.clientX;
          drag.y2 = event.clientY;
          render();
          return;
        }
        pending = event;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          pointed = pending.target;
          const rect = pointed.getBoundingClientRect();
          if (rect.width && rect.height)
            send("cursor", {
              target: targetOf(pointed),
              x: (pending.clientX - rect.left) / rect.width,
              y: (pending.clientY - rect.top) / rect.height,
            });
          render();
        });
      },
      true,
    );
    document.addEventListener("pointerleave", () => {
      pointed = null;
      render();
      send("cursor", { target: null });
    });
    document.addEventListener(
      "click",
      (event) => {
        if (fromTools(event)) return;
        const el = event.target;
        if (!(el instanceof Element) || (mode === "browse" && !event.altKey))
          return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (mode === "region") return;
        let target = targetOf(el);
        if (mode === "comment") {
          let anchor = el;
          while (
            anchor.parentElement &&
            resolve(targetOf(anchor)).element !== anchor
          )
            anchor = anchor.parentElement;
          target = targetOf(anchor);
          if (
            anchor.id === "root" ||
            ["BODY", "HTML"].includes(anchor.tagName)
          ) {
            target = {
              selector: anchor.id ? "#root" : anchor.localName,
              tag: anchor.localName,
              stable: true,
              label: "页面空白处",
            };
          }
          const b = anchor.getBoundingClientRect();
          target.point = {
            x: (event.clientX - b.left) / Math.max(1, b.width),
            y: (event.clientY - b.top) / Math.max(1, b.height),
          };
        }
        if (event.altKey) {
          send("doc", { target, href: doc });
          return;
        }
        if (!resolve(target).element) {
          message("这里有多个相同元素，请选择带名称的组件或其容器。");
          return;
        }
        selected = target;
        send("target", {
          target: {...target, ancestors: ancestorsOf(resolve(target).element)},
          mode,
          rect: bounds(target),
          point: { x: event.clientX, y: event.clientY },
          route: route(),
        });
      },
      true,
    );
    window.addEventListener("message", async (event) => {
      if (event.source !== parent || event.origin !== parentOrigin || (inline && !version)) return;
      const data = event.data || {};
      if (data.studio === "inspectLock" && event.ports[0]) {
        const port=event.ports[0];
        try {
          if (data.version!==version || data.project!==project) throw Error("当前预览已切换，请重试。");
          port.postMessage({id:data.id, ...inspectLock(data)});
        } catch(e) {port.postMessage({id:data.id,error:e.message});}
        port.close();
        return;
      }
      if (
        data.studio === "mode" &&
        ["pick", "browse", "comment", "region"].includes(data.mode)
      ) {
        mode = data.mode;
        if (typeof data.toolsVisible === "boolean") toolsVisible = data.toolsVisible;
        if (!toolsVisible) {
          pointed = focused = focusedPoint = drag = selected = null;
          cancelAnimationFrame(raf);
          raf = 0;
        }
        document.documentElement.dataset.studioMode = mode;
        render();
      } else if (data.studio === "playback") {
        setPaused(Boolean(data.paused));
      } else if (data.studio === "selection") {
        selected = data.target;
        anchor();
      } else if (data.studio === "peers" && Array.isArray(data.peers)) {
        peers = data.peers;
        render();
      } else if (data.studio === "locate") {
        await contentReady;
        const { element, count } = resolve(data.target);
        clearTimeout(flashTimer);
        focused = element;
        focusedPoint = data.target.point || null;
        if (element) {
          element.scrollIntoView({ block: "center", inline: "nearest" });
          flashTimer = setTimeout(() => {
            focused = null;
            render();
          }, 2400);
        } else
          message(
            count
              ? "匹配到多个元素，请重新指认。"
              : "原目标已移除或更名，请重新指认。",
          );
        send("located", {
          target: data.target,
          found: !!element,
          count: count || 0,
        });
        render();
      }
    });
    window.addEventListener(
      "scroll",
      () => {
        render();
        anchor();
      },
      true,
    );
    window.addEventListener("resize", () => {
      render();
      anchor();
    });
  }
  if (inline) {
    sheet.textContent = appliedCSS;
    return {
      present(record) {
        version = record?.id || null;
        sheet.textContent = record?.css ?? appliedCSS;
        if (record) {
          sheet.dataset.studioPreview = version;
          contentReady.then(found => {
            if (version !== record.id) return;
            if (found) send("ready", {route: route()});
            else send("error", {message: "项目组件尚未加载，请刷新重试。"});
          });
        } else {
          delete sheet.dataset.studioPreview;
          pointed = focused = drag = selected = focusedPoint = null;
          peers = [];
          mode = "browse";
          setPaused(false);
          render();
        }
      }
    };
  }
  load().catch((error) => {
    message(error.message);
    send("error", { message: error.message });
  });
}
