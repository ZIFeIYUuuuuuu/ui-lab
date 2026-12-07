import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createRoot } from "react-dom/client";
import { entries, entriesById } from "../demo-lab/src/registry.js";
import Reader from "./Reader.jsx";
import "./style.css";

const kinds = {
  principle: "设计原则",
  pattern: "设计模式",
  recipe: "组件配方",
  technique: "实现技巧",
  "quality-rule": "质量规则",
  interaction: "交互行为",
};
const components = {
  drawer: "抽屉",
  button: "按钮",
  dialog: "弹窗",
  table: "表格",
  form: "表单",
  card: "卡片",
};
const documents = entries.map((entry, index) => ({
  entry,
  number: String(index + 1).padStart(3, "0"),
  terms: [
    entry.name,
    entry.id,
    entry.summary,
    kinds[entry.kind],
    ...entry.componentTypes.flatMap((key) => [key, components[key] || ""]),
  ]
    .join(" ")
    .toLowerCase(),
}));
const featured = "pattern/floating-drawer";
const paths = {
  search: "M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12m5 11 6 6",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  library: "M3 4h5v16H3zm8 0h3v16h-3zm5 1 3-1 3 15-3 1z",
};
function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="bevel"
      strokeLinecap="square"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function loadSaved() {
  try {
    return new Set(
      JSON.parse(localStorage.getItem("ui-lab.archive.saved") || "[]"),
    );
  } catch {
    return new Set();
  }
}
function readLocation() {
  const [path, query = ""] = location.hash.slice(1).split("?");
  const params = new URLSearchParams(query);
  const recordId = path.startsWith("/") ? path.slice(1) : "";
  return {
    saved: path === "saved" || params.has("saved"),
    query: params.get("q") || "",
    kind: params.get("kind") || "",
    component: params.get("c") || "",
    selected: recordId || params.get("id") || featured,
    detail: Boolean(recordId) || path === "inspect",
  };
}

function address(state) {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.kind) params.set("kind", state.kind);
  if (state.component) params.set("c", state.component);
  if (!state.detail && state.selected !== featured)
    params.set("id", state.selected);
  if (state.detail && state.saved) params.set("saved", "1");
  const path = state.detail ? "/" + state.selected : state.saved ? "saved" : "";
  return "#" + path + (params.size ? "?" + params : "");
}

const narrow = matchMedia("(max-width: 759px)");
function listenToWidth(notify) {
  narrow.addEventListener("change", notify);
  return () => narrow.removeEventListener("change", notify);
}

function App() {
  const [state, setState] = useState(readLocation);
  const [saved, setSaved] = useState(loadSaved);
  const mobile = useSyncExternalStore(listenToWidth, () => narrow.matches);
  const input = useRef(null);
  const list = useRef(null);
  const listScroll = useRef(0);
  const focusRow = useRef(false);
  const focusSearch = useRef(false);
  useEffect(() => {
    const read = () => setState(readLocation());
    window.addEventListener("popstate", read);
    window.addEventListener("hashchange", read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("hashchange", read);
    };
  }, []);
  function update(patch, push = false) {
    const next = { ...state, ...patch };
    const hash = address(next);
    if (location.hash !== hash)
      history[push ? "pushState" : "replaceState"](null, "", hash);
    setState(next);
  }
  function resetList() {
    listScroll.current = 0;
    list.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }
  function scope(favorites) {
    resetList();
    update(
      {
        detail: false,
        saved: favorites,
        query: "",
        kind: "",
        component: "",
        selected: featured,
      },
      true,
    );
  }
  function filter(patch) {
    resetList();
    update({ ...patch, detail: false });
  }
  function toggle(id) {
    const next = new Set(saved);
    next.has(id) ? next.delete(id) : next.add(id);
    setSaved(next);
    try {
      localStorage.setItem("ui-lab.archive.saved", JSON.stringify([...next]));
    } catch {}
    if (state.saved && !next.has(id) && state.selected === id) {
      update({ detail: false });
      window.scrollTo(0, 0);
    }
  }
  const pool = documents.filter(
    ({ entry }) => !state.saved || saved.has(entry.id),
  );
  const needles = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = pool.filter(
    ({ entry, terms }) =>
      (!state.kind || entry.kind === state.kind) &&
      (!state.component || entry.componentTypes.includes(state.component)) &&
      needles.every((term) => terms.includes(term)),
  );
  if (needles.length)
    matches.sort(
      (a, b) =>
        Number(
          needles.every((term) => b.entry.name.toLowerCase().includes(term)),
        ) -
        Number(
          needles.every((term) => a.entry.name.toLowerCase().includes(term)),
        ),
    );
  const selected =
    (state.detail && entriesById.get(state.selected)) ||
    (matches.find(({ entry }) => entry.id === state.selected) || matches[0])
      ?.entry;
  const showRecord = Boolean(selected) && (!mobile || state.detail);
  function choose(entry) {
    listScroll.current = list.current?.scrollTop ?? 0;
    update({ selected: entry.id, detail: true }, true);
    window.scrollTo(0, 0);
  }
  function backToIndex() {
    focusRow.current = true;
    update({ detail: false });
  }
  useLayoutEffect(() => {
    if (state.detail) window.scrollTo(0, 0);
    if (mobile && state.detail) {
      document.getElementById("doc-title")?.focus({ preventScroll: true });
    } else if (list.current) {
      list.current.scrollTop = listScroll.current;
      if (focusSearch.current) {
        input.current?.focus();
        input.current?.select();
        focusSearch.current = false;
      } else if (focusRow.current) {
        list.current
          .querySelector('[aria-current="page"]')
          ?.focus({ preventScroll: true });
        focusRow.current = false;
      }
    }
  }, [mobile, state.detail, state.selected]);
  useEffect(() => {
    function shortcut(event) {
      if (
        event.key !== "/" ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(
          document.activeElement.tagName,
        ) ||
        document.activeElement.isContentEditable
      )
        return;
      event.preventDefault();
      if (mobile && state.detail) {
        focusSearch.current = true;
        update({ detail: false });
      } else {
        input.current?.focus();
        input.current?.select();
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [mobile, state]);
  const FinderTitle = mobile ? "h1" : "h2";
  return (
    <div className="terminal">
      <header className="rail">
        <div className="rail-inner">
          <a
            className="wordmark"
            href="#"
            aria-label="UI LAB 知识索引"
            onClick={(event) => {
              event.preventDefault();
              scope(false);
            }}
          >
            <i aria-hidden="true" />
            <b>
              UI<span>LAB</span>
            </b>
          </a>
          <span className="rail-title">设计档案库</span>
          <nav aria-label="主导航">
            {mobile && showRecord ? (
              <button className="index-back" onClick={backToIndex}>
                ← 返回检索结果
              </button>
            ) : (
              <button aria-pressed={!state.saved} onClick={() => scope(false)}>
                <Icon name="library" />
                知识索引
              </button>
            )}
            <button aria-pressed={state.saved} onClick={() => scope(true)}>
              <Icon name="bookmark" />
              我的收藏 <small>{saved.size}</small>
            </button>
          </nav>
        </div>
      </header>
      <main
        className={"desk" + (mobile && showRecord ? " reading-mobile" : "")}
      >
        <aside className="finder" aria-label="档案检索">
          <div className="finder-head">
            <FinderTitle>{state.saved ? "我的收藏" : "档案索引"}</FinderTitle>
            <span lang="en">{state.saved ? "SAVED" : "INDEX"}</span>
          </div>
          <div className="query">
            <Icon name="search" />
            <input
              id="query"
              ref={input}
              type="search"
              aria-label="检索档案"
              autoComplete="off"
              value={state.query}
              placeholder="搜索条目、组件或关键词"
              onChange={(event) => filter({ query: event.target.value })}
            />
            {state.query ? (
              <button
                aria-label="清空搜索"
                onClick={() => {
                  filter({ query: "" });
                  input.current.focus();
                }}
              >
                ×
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <div className="filters">
            <select
              aria-label="按分类筛选"
              value={state.kind}
              onChange={(e) => filter({ kind: e.target.value })}
            >
              <option value="">全部分类</option>
              {Object.entries(kinds).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}（
                  {pool.filter(({ entry }) => entry.kind === key).length}）
                </option>
              ))}
            </select>
            <select
              aria-label="按组件筛选"
              value={state.component}
              onChange={(e) => filter({ component: e.target.value })}
            >
              <option value="">全部组件</option>
              {Object.entries(components).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="hits-head">
            <span>
              {state.query || state.kind || state.component
                ? "检索结果"
                : state.saved
                  ? "收藏条目"
                  : "全部档案"}
            </span>
            <span aria-live="polite">{matches.length} 条</span>
          </div>
          <div className="result-scroll" ref={list}>
            {matches.map(({ entry, number }) => (
              <button
                className="record"
                aria-current={selected?.id === entry.id ? "page" : undefined}
                key={entry.id}
                onClick={() => choose(entry)}
              >
                <span className="rec-number">{number}</span>
                <span className="rec-main">
                  <span className="rec-kind">{kinds[entry.kind]}</span>
                  <strong>{entry.name}</strong>
                </span>
                <span className="rec-arrow" aria-hidden="true">
                  ›
                </span>
              </button>
            ))}
            {!matches.length && (
              <div className="no-results">
                <h3>
                  {state.saved && !saved.size
                    ? "尚未收藏条目"
                    : "没有匹配的档案"}
                </h3>
                <button
                  onClick={() =>
                    state.saved && !saved.size
                      ? scope(false)
                      : filter({ query: "", kind: "", component: "" })
                  }
                >
                  {state.saved && !saved.size ? "浏览知识索引" : "清除筛选"} →
                </button>
              </div>
            )}
          </div>
        </aside>
        {showRecord ? (
          <div className="inspection">
            <Reader
              key={selected.id}
              entry={selected}
              kindName={kinds[selected.kind]}
              saved={saved.has(selected.id)}
              onToggle={toggle}
            />
          </div>
        ) : (
          !mobile && <div className="idle">选择一份档案，查阅正文与示例。</div>
        )}
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
