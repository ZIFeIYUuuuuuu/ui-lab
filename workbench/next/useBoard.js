import { useEffect, useRef, useState, useCallback } from "react";

const query = new URLSearchParams(location.search);
const member = crypto.randomUUID();
const storageKey = (pid) => "ui-lab:composition:" + pid;
const isEditable = (e) =>
  e.target?.closest?.("input,textarea,[contenteditable=true],select,button");
const readLocal = (pid) => {
  try {
    return JSON.parse(localStorage.getItem(storageKey(pid)) || "{}");
  } catch {
    return {};
  }
};
export async function api(pid, path, data) {
  const res = await fetch(
    "/api/studio/" + path + (data ? "" : "?project=" + encodeURIComponent(pid)),
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, project: pid }),
        }
      : { cache: "no-store" },
  );
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw Error("本机服务未就绪");
  const out = await res.json();
  if (!res.ok || out.error) throw Error(out.error || "读取失败");
  return out;
}
const initial = {
  versions: [],
  comments: [],
  decisions: [],
  favorites: [],
  history: [],
  legacy: [],
  base: "original",
};
export function useBoard(pid) {
  const memory = useRef(readLocal(pid)).current;
  const seed = query.get("ref");
  const [quality, setQuality] = useState({});
  const [conflict, warn] = useState("");
  const tipVisible = useRef(false);
  const [dialog, setDialog] = useState(false),
    [dockTop, dock] = useState(false),
    [edges, setEdges] = useState({ bottom: 0, top: 0 });
  const [state, setState] = useState(initial),
    [id, select] = useState(query.get("v") || memory.id || ""),
    review = query.has("review");
  const [tools, open] = useState(
      !!seed || query.has("tools") || query.has("preview") || review,
    ),
    [mode, setMode] = useState(seed ? "pick" : "browse"),
    [panel, setPanel] = useState(query.has("preview") ? "preview" : ""),
    [target, pick] = useState(null),
    [items, setItems] = useState([]),
    [rect, position] = useState(null),
    [point, pin] = useState(null);
  const [busy, loading] = useState(false),
    [ready, online] = useState(false),
    [seen, setSeen] = useState(null),
    [error, alert] = useState(""),
    [message, tell] = useState(""),
    [running, setJob] = useState(null),
    [paused, pause] = useState(false);
  const [amount, setAmount] = useState(memory.amount ?? 78),
    [count, setCount] = useState(memory.count || 3),
    [source, from] = useState(memory.source || "local"),
    [intent, describe] = useState(""),
    [refs, bring] = useState(seed ? [seed] : []),
    [catalog, registry] = useState([]),
    [regions, protect] = useState(memory.regions || []),
    [locks, lock] = useState(memory.locks || []);
  const [effort, think] = useState(memory.effort || ""),
    [model, chooseModel] = useState(memory.model || ""),
    [models, setModels] = useState([]),
    [wide, narrow] = useState(false),
    [compare, setCompare] = useState(""),
    [reason, note] = useState(""),
    [plan, approve] = useState(null),
    [included, include] = useState([]),
    [comments, setComments] = useState([]),
    [peers, setPeers] = useState([]),
    [nickname, rename] = useState(
      memory.nickname || "访客 " + member.slice(-3),
    ),
    [place, setPlace] = useState(""),
    [batch, browse] = useState(""),
    [favoriteOnly, filter] = useState(false);
  const frame = useRef(),
    second = useRef(),
    seq = useRef(0),
    working = useRef(false),
    pending = useRef(""),
    cursor = useRef({}),
    actions = useRef({}),
    cache = useRef(new Map()),
    channel = useRef(crypto.randomUUID()).current;
  const legacy = state.legacy.flatMap((s, i) =>
    s.designs.map((d, k) => ({
      ...d,
      legacy: true,
      batch: s.id,
      number: state.legacy.length - i + "·" + "ABCD"[k],
      source: "legacy",
      parent: "original",
      target: { selector: s.selector, label: s.selector },
      created: s.created,
    })),
  );
  const all = [
    { id: "original", number: 0, name: "原版", source: "original" },
    ...state.versions,
    ...legacy,
  ];
  const version = all.find((v) => v.id === id) || all[0],
    project = state.project;
  const get = (v) => all.find((d) => d.id === v);
  const origin = project && new URL(project.route).origin;
  const group = all.filter(
    (v) =>
      v.batch &&
      v.batch === (batch || version.batch) &&
      (!target || v.target?.selector === target.selector),
  );
  const start = group.length ? get(group[0].parent) : null;
  const currentTarget =
    target || items.find((t) => t.selector === version.target?.selector);
  const status = running?.status === "running";
  function post(payload, side = frame) {
    if (origin) side.current?.contentWindow?.postMessage(payload, origin);
  }
  const refresh = useCallback(async () => {
    const n = ++seq.current;
    const data = await api(pid, "state");
    if (n === seq.current) {
      setState(data);
      setComments(data.comments);
      setJob(data.job || null);
    }
    return data;
  }, [pid]);
  const applyView = useCallback(
    async (id, receiver) => {
      const key = id || "original";
      if (!cache.current.has(key))
        cache.current.set(
          key,
          api(pid, "view", { id: key }).catch((e) => {
            cache.current.delete(key);
            throw e;
          }),
        );
      const { designs, check } = await cache.current.get(key);
      receiver({ studio: "present", id: key, designs, check });
    },
    [pid],
  );
  const first = useRef(true);
  useEffect(() => {
    refresh()
      .then((data) => {
        if (first.current) {
          first.current = false;
          const incoming = query.get("v") || memory.id || data.base;
          if (
            incoming === "original" ||
            data.versions.some((v) => v.id === incoming) ||
            data.legacy.some((s) => s.designs.some((d) => d.id === incoming))
          )
            select(incoming);
          else select(data.base);
          // A shared preview must keep its batch when switching to the original.
          if (query.has("preview")) {
            const initial = data.versions.find((v) => v.id === incoming);
            if (initial?.batch) browse(initial.batch);
          }
          if (
            data.job?.status === "running" &&
            !review &&
            sessionStorage.getItem("uil-job:" + pid) === data.job.id
          ) {
            pending.current = data.job.id;
            open(true);
            setPanel("");
            setMode("browse");
          }
        }
      })
      .catch((e) => alert(e.message));
    api(pid, "components")
      .then((c) => registry(c.items))
      .catch((e) => alert(e.message));
    const ch = new BroadcastChannel(channel);
    ch.onmessage = (e) => {
      if (e.data?.id && !review) {
        bring((ids) =>
          [e.data.id, ...ids.filter((k) => k !== e.data.id)].slice(0, 3),
        );
        setPanel("draw");
        open(true);
        ch.postMessage({ received: e.data.id });
        tell("参考已带回");
      }
    };
    return () => ch.close();
  }, [pid, refresh]);
  useEffect(() => {
    if (!project || !id) return;
    const url = new URL(location.href);
    url.searchParams.set("v", id);
    history.replaceState(null, "", url);
    if (!review)
      localStorage.setItem(
        storageKey(pid),
        JSON.stringify({
          id,
          amount,
          count,
          locks,
          regions,
          model,
          effort,
          nickname,
          source,
        }),
      );
  }, [
    project?.id,
    id,
    amount,
    count,
    locks,
    regions,
    model,
    effort,
    nickname,
    source,
  ]);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => tell(""), 3600);
    return () => clearTimeout(t);
  }, [message]);
  function clearMode() {
    setMode("browse");
    setPanel("");
    approve(null);
    setCompare("");
    narrow(false);
    pin(null);
  }
  function toggle() {
    if (!tools) {
      open(true);
      setMode(review ? "browse" : "pick");
      setPanel("");
      return;
    }
    open(false);
    clearMode();
    pause(false);
    tell("");
    dock(false);
  }
  function modeTo(next) {
    if (review && next !== "comment") return;
    open(true);
    clearMode();
    setMode(mode === next ? "browse" : next);
  }
  function reveal(next) {
    open(true);
    setMode("browse");
    setCompare("");
    approve(null);
    pin(null);
    setPanel(panel === next ? "" : next);
  }
  function selectTarget(t, comment = false, where = null) {
    if (!t) return;
    alert("");
    open(true);
    pick(t);
    describe("");
    position(null);
    pin(where);
    setMode("browse");
    approve(null);
    const prior = state.versions.find(
      (v) =>
        v.target?.selector === t.selector &&
        v.parent === id &&
        !state.archived?.includes(v.batch),
    );
    browse(
      t.selector === version.target?.selector
        ? version.batch || ""
        : prior?.batch || "",
    );
    setPanel(comment ? "notes" : "draw");
    setCompare("");
  }
  function choose(key, override) {
    const v = get(key) || override;
    if (!v) return;
    alert("");
    setMode("browse");
    approve(null);
    select(key);
    if (v.target && v.batch) {
      browse(v.batch);
      pick(items.find((t) => t.selector === v.target.selector) || v.target);
    }
    if (v.id === "original") {
      pick(null);
      browse("");
    }
  }
  function flip(dir) {
    if (!group.length) return;
    const options = [...(start ? [start] : []), ...group],
      n = options.findIndex((v) => v.id === id);
    const item =
      options[(Math.max(0, n) + dir + options.length) % options.length];
    if (item === start) {
      select(item.id);
      setMode("browse");
      approve(null);
    } else choose(item.id);
  }
  function key(code) {
    if (code === "Escape" && tipVisible.current) {
      post({ studio: "dismissTip" });
      tipVisible.current = false;
      return;
    }
    if (code === "KeyA") toggle();
    if (code === "KeyD" && !review) {
      open(true);
      if (currentTarget) {
        setPanel("draw");
        setMode("browse");
      } else modeTo("pick");
    }
    if (code === "Escape") {
      if (panel || mode !== "browse" || compare) {
        clearMode();
      } else if (tools) toggle();
    }
    if (
      tools &&
      !review &&
      ["draw", "preview"].includes(panel) &&
      (code === "ArrowLeft" || code === "ArrowRight")
    )
      flip(code === "ArrowLeft" ? -1 : 1);
  }
  function sendMode() {
    post({ studio: "mode", mode, toolsVisible: tools });
    post({ studio: "playback", paused });
    post({ studio: "selection", selector: currentTarget?.selector });
  }
  function onHost(d, isSecond) {
    if (d.studio === "ready") {
      if (isSecond) {
        if (compare)
          applyView(compare, (payload) => post(payload, second)).catch((e) =>
            alert(e.message),
          );
        return;
      }
      if (!d.items) {
        alert("请重启项目预览以加载新版工具");
        return;
      }
      tipVisible.current = false;
      online(true);
      setItems(d.items);
      setPlace(d.route);
      sendMode();
      if (d.route === new URL(project.route).pathname)
        applyView(id, (payload) => post(payload)).catch((e) =>
          alert(e.message),
        );
      return;
    }
    if (d.studio === "rejected" && d.id === (isSecond ? compare : id)) {
      const msg =
        "已拦截「" +
        (get(d.id)?.name || "候选") +
        "」 · " +
        d.quality.issues.join("、");
      if (isSecond) setCompare("");
      else {
        setQuality((old) => ({ ...old, [id]: d.quality }));
        browse(version.batch || "");
        select(version.parent || "original");
      }
      alert(msg);
      return;
    }
    if (isSecond) return;
    if (d.studio === "inventory" && Array.isArray(d.items)) setItems(d.items);
    if (d.studio === "tip") {
      tipVisible.current = !!d.shown;
      return;
    }
    if (d.studio === "dialog") {
      setDialog(!!d.shown);
      return;
    }
    if (d.studio === "edges") setEdges(d.edges);
    if (d.studio === "shortcut") key(d.key);
    if (d.studio === "anchor" && currentTarget?.selector === d.selector)
      position(d.rect);
    if (d.studio === "target") {
      if (review && d.mode !== "comment") return;
      selectTarget(
        d.target,
        d.mode === "comment",
        d.mode === "comment" ? d.point : null,
      );
    }
    if (d.studio === "presented" && d.id === id) {
      setSeen(d.id);
      if (d.quality) setQuality((old) => ({ ...old, [id]: d.quality }));
    }
    if (d.studio === "cursor")
      cursor.current = { selector: d.selector, x: d.x, y: d.y };
    if (d.studio === "error") {
      alert(d.message);
      setSeen(null);
    }
  }
  actions.current = { onHost, key, sendMode };
  useEffect(() => {
    if (!origin) return;
    const handler = (e) => {
      if (e.origin !== origin || !e.data?.studio) return;
      if (e.source === frame.current?.contentWindow)
        actions.current.onHost(e.data, false);
      else if (e.source === second.current?.contentWindow)
        actions.current.onHost(e.data, true);
    };
    const keyboard = (e) => {
      if (
        (e.altKey && ["KeyA", "KeyD"].includes(e.code)) ||
        e.key === "Escape" ||
        (!isEditable(e) && ["ArrowLeft", "ArrowRight"].includes(e.key))
      ) {
        if (e.altKey) e.preventDefault();
        if (!e.repeat) actions.current.key(e.code);
      }
    };
    window.addEventListener("message", handler);
    window.addEventListener("keydown", keyboard);
    post({ studio: "hello" });
    return () => {
      window.removeEventListener("message", handler);
      window.removeEventListener("keydown", keyboard);
    };
  }, [origin]);
  useEffect(() => {
    if (ready) sendMode();
  }, [mode, tools, paused, ready, currentTarget?.selector]);
  useEffect(() => {
    if (!ready || !id || place !== new URL(project.route).pathname) return;
    let active = true;
    setSeen(null);
    applyView(id, (payload) => {
      if (active) post(payload);
    }).catch((e) => {
      if (active) alert(e.message);
    });
    return () => {
      active = false;
    };
  }, [id, ready, place, applyView]);
  useEffect(() => {
    if (!compare || !ready) return;
    let active = true;
    applyView(compare, (payload) => {
      if (active) post(payload, second);
    }).catch((e) => alert(e.message));
    return () => {
      active = false;
    };
  }, [compare, ready]);
  useEffect(() => {
    if (!ready || !tools || !id) return;
    let alive = true,
      timer;
    const poll = async () => {
      if (alive && !document.hidden)
        try {
          const r = await api(pid, "presence", {
            ...cursor.current,
            member,
            label: nickname,
            version: id,
          });
          if (!alive) return;
          setComments((old) =>
            JSON.stringify(old) === JSON.stringify(r.comments)
              ? old
              : r.comments,
          );
          setPeers((prev) => (prev.length || r.peers.length ? r.peers : prev));
          post({ studio: "peers", peers: r.peers });
          if (r.job?.id && pending.current === r.job.id) setJob(r.job);
        } catch {}
      if (alive) timer = setTimeout(poll, 750);
    };
    poll();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [ready, tools, nickname, id]);
  useEffect(() => {
    if (!status) return;
    let active = true,
      polling = false;
    const check = async () => {
      if (polling || document.hidden) return;
      polling = true;
      try {
        const { job } = await api(pid, "job", {});
        if (active && job?.id === running.id) {
          setJob(job);
          if (job.status !== "running" && pending.current !== job.id)
            await refresh();
        }
      } catch (e) {
        if (active) alert(e.message);
      } finally {
        polling = false;
      }
    };
    const timer = setInterval(check, 1700);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [status, running?.id, pid, refresh]);
  useEffect(() => {
    if (!pending.current || running?.id !== pending.current || status) return;
    const completed = running;
    pending.current = "";
    sessionStorage.removeItem("uil-job:" + pid);
    if (completed.status !== "complete") {
      tell(completed.phase);
      return;
    }
    refresh()
      .then((data) => {
        const v = data.versions.find((v) => v.id === completed.ids[0]);
        if (!v) return;
        if (
          (id === completed.parent ||
            (version.batch && v.excludedBatches?.at(-1) === version.batch)) &&
          (!target || target.selector === v.target.selector)
        ) {
          choose(v.id, v);
          open(true);
          setPanel("preview");
        }
        tell(completed.phase + " · " + v.target.label);
      })
      .catch((e) => alert(e.message));
  }, [running, status]);
  useEffect(() => {
    if (
      review ||
      !tools ||
      panel !== "draw" ||
      source !== "codex" ||
      models.length
    )
      return;
    let valid = true;
    fetch("/api/project-library/models", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    })
      .then((r) => r.json())
      .then((r) => {
        if (valid && r.models) setModels(r.models);
      })
      .catch(() => {});
    return () => {
      valid = false;
    };
  }, [tools, source, panel]);
  async function run(action, payload = {}, after) {
    if (
      working.current ||
      (review && !["comment", "reply", "start"].includes(action))
    )
      return;
    working.current = true;
    loading(true);
    alert("");
    try {
      const r = await api(pid, action, payload);
      if (action === "start") {
        location.reload();
        return;
      }
      if (action === "prepare") {
        approve(r);
        return;
      }
      if (r.job) {
        pending.current = r.job;
        sessionStorage.setItem("uil-job:" + pid, r.job);
      }
      const data = await refresh();
      after?.(r, data);
    } catch (e) {
      alert(e.message);
    } finally {
      working.current = false;
      loading(false);
    }
  }
  async function draw(kind = "draw", extra = {}) {
    if (!currentTarget) return;
    if (conflict) {
      alert("先返回起点再抽，避免沿用冲突");
      return;
    }
    const parent = extra.parent ?? (version.legacy ? state.base : version.id);
    const prior = state.versions.filter(
      (v) =>
        !state.archived?.includes(v.batch) &&
        v.source === "local" &&
        v.parent === parent &&
        v.target.selector === currentTarget.selector &&
        v.amount === amount,
    );
    const body = {
      target: currentTarget,
      source,
      parent,
      amount,
      count,
      model,
      effort,
      intent,
      refs,
      locks,
      regions,
      comments: included,
      offset: prior.length,
      ...extra,
    };
    await run(kind, body, (r, data) => {
      if (r.reused) tell("与已有方案相同，已打开历史版本");
      if (r.exhausted) {
        tell("本轮已看完 · 更换参考或调整幅度后再抽");
        return;
      }
      if (r.same) {
        tell("幅度为零，已保持当前版本");
        return;
      }
      if (r.job) {
        tell("已提交到本机 Codex");
        return;
      }
      const v = data.versions.find((v) => v.id === r.ids[0]);
      if (v) {
        choose(v.id, v);
        setPanel("preview");
        if (amount === 0) tell("保持当前版");
      }
    });
  }
  function probe(selectors) {
    const target = frame.current?.contentWindow;
    return new Promise((resolve, reject) => {
      if (!target) {
        reject(Error("网页未连接"));
        return;
      }
      const channel = new MessageChannel();
      const timer = setTimeout(() => {
        channel.port1.close();
        reject(Error("选区未响应，请重新打开网页"));
      }, 3000);
      channel.port1.onmessage = (e) => {
        clearTimeout(timer);
        channel.port1.close();
        resolve(e.data);
      };
      target.postMessage({ studio: "probe", selectors }, origin, [
        channel.port2,
      ]);
    });
  }
  async function lockRegion() {
    if (!currentTarget) return;
    const key = currentTarget.selector;
    if (regions.some((x) => x.selector === key)) {
      protect(regions.filter((x) => x.selector !== key));
      return;
    }
    if (regions.length >= 12) {
      alert("请先解除一个部件锁");
      return;
    }
    try {
      const stamp = (await probe([key]))[key];
      if (!stamp || !stamp.width) throw Error("部件没有显示，请重新选取");
      protect([...regions, { ...currentTarget, stamp }]);
    } catch (e) {
      alert(e.message);
    }
  }
  useEffect(() => {
    warn("");
    const protectedRegions = version.regions?.filter((t) => t.stamp);
    if (!ready || id !== seen || !protectedRegions?.length) return;
    let active = true;
    const t = setTimeout(async () => {
      try {
        const after = await probe(protectedRegions.map((o) => o.selector));
        if (!active) return;
        for (const region of protectedRegions) {
          const a = region.stamp,
            b = after[region.selector];
          if (!b) {
            warn("锁定的" + region.label + "已不在原位置");
            break;
          }
          // The host preflight compares against the parent at the live viewport.
          if (a.viewport !== b.viewport) {
            if (!quality[id]?.locksChecked)
              warn("当前尺寸尚未核对锁定部件，请重新预览");
            continue;
          }
          if (a.width !== b.width || a.height !== b.height) {
            warn(
              region.label +
                "已锁定 · " +
                a.width +
                " × " +
                a.height +
                " 变为 " +
                b.width +
                " × " +
                b.height,
            );
            break;
          }
          if (
            ["font", "display", "radius", "padding", "ink", "background"].some(
              (k) => a[k] !== b[k],
            )
          ) {
            warn(region.label + "已锁定，样式出现变化");
            break;
          }
        }
      } catch (e) {
        if (active) warn(e.message);
      }
    }, 420);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [id, ready, seen, wide, quality]);
  useEffect(() => {
    if (!ready || !seen || id !== seen || !version.regions?.length) return;
    let timer;
    const again = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () => applyView(id, (d) => post(d)).catch((e) => alert(e.message)),
        180,
      );
    };
    window.addEventListener("resize", again);
    return () => {
      window.removeEventListener("resize", again);
      clearTimeout(timer);
    };
  }, [ready, id, seen, version.regions, applyView]);
  useEffect(() => {
    if (!conflict || version.id === "original" || !version.parent) return;
    alert(conflict + "，已回到起点");
    browse(version.batch || "");
    select(version.parent);
  }, [conflict, version.id]);
  function adopt() {
    if (conflict || seen !== id) return;
    run("adopt", { id, reason }, () => {
      note("");
      tell("已留用「" + version.name + "」，现在可以继续选别处");
      clearMode();
    });
  }
  function share() {
    const url = new URL(location.href);
    url.searchParams.delete("ref");
    url.searchParams.delete("preview");
    url.searchParams.set("v", id);
    url.searchParams.set("review", "1");
    navigator.clipboard
      .writeText(url.href)
      .then(() => tell("已复制当前版本的本机评审链接"))
      .catch(() => alert("复制失败，请检查浏览器权限"));
  }
  useEffect(() => {
    if (
      !ready ||
      !tools ||
      panel !== "preview" ||
      !currentTarget ||
      currentTarget.role === "page" ||
      seen !== id
    )
      return;
    post({ studio: "ensureVisible", selector: currentTarget.selector });
  }, [ready, tools, panel, seen, id, currentTarget?.selector]);
  const offRoute = !!(
    ready &&
    project &&
    place !== new URL(project.route).pathname
  );
  return {
    state,
    quality,
    pid,
    id,
    project,
    version,
    get,
    legacy,
    group,
    start,
    target: currentTarget,
    items,
    rect,
    point,
    frame,
    second,
    tools,
    mode,
    panel,
    busy,
    ready,
    seen,
    error,
    message,
    job: running,
    status,
    paused,
    amount,
    count,
    source,
    intent,
    refs,
    catalog,
    regions,
    locks,
    model,
    effort,
    models,
    wide,
    compare,
    reason,
    plan,
    included,
    comments,
    peers,
    nickname,
    channel,
    offRoute,
    review,
    favoriteOnly,
    conflict,
    dialog,
    edges,
    dockTop,
    dock,
    toggle,
    open,
    clearMode,
    setMode,
    modeTo,
    reveal,
    setPanel,
    selectTarget,
    choose,
    flip,
    run,
    draw,
    adopt,
    share,
    lockRegion,
    probe,
    alert,
    tell,
    pause,
    setAmount,
    setCount,
    from,
    describe,
    bring,
    lock,
    protect,
    think,
    chooseModel,
    narrow,
    setCompare,
    note,
    approve,
    include,
    rename,
    pin,
    filter,
    select,
    browse,
    post,
  };
}
