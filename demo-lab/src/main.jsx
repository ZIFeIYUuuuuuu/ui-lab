import React, {
  lazy,
  memo,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import { marked } from "marked";
import familyIndex from "../../catalog/quality-families.json";
import { entries, entriesById, loadManifest, loadText } from "./registry";
import "./styles.css";

const ExampleStage = lazy(() => import("./ExampleStage"));

const kinds = {
  principle: "设计原则",
  pattern: "界面模式",
  interaction: "交互实践",
  technique: "实现技术",
  recipe: "组件配方",
  "quality-rule": "质量规则",
};
const groups = Object.keys(kinds).map((kind) => [
  kind,
  entries.filter((entry) => entry.kind === kind),
]);
const viewModes = [
  ["comparison", "对照"],
  ["recommended", "推荐"],
  ["avoid", "反例"],
];
const detailLink = (entry) => "#/knowledge/" + entry.id;
const normalized = (text) => (text || "").normalize("NFKC").toLocaleLowerCase();
const archivedVisual = /^\/?reports\/.*\.(?:png|webm)$/i;
const archiveNotice = "历史视觉快照未随精简版分发";

function useText(path) {
  const [result, setResult] = useState(null);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    loadText(path, controller.signal).then(
      (text) => {
        if (!controller.signal.aborted) setResult({ path, attempt, text });
      },
      () => {
        if (!controller.signal.aborted)
          setResult({ path, attempt, failed: true });
      },
    );
    return () => controller.abort();
  }, [path, attempt]);
  return {
    state: result?.path === path && result.attempt === attempt ? result : null,
    retry: () => retry((value) => value + 1),
  };
}

function LoadFeedback({ state, retry, subject }) {
  return state?.failed ? (
    <div role="alert">
      <p>{subject}暂时无法读取。</p>
      <button onClick={retry}>重新加载{subject}</button>
    </div>
  ) : (
    <p role="status">正在加载{subject}…</p>
  );
}

function Reading({ unit }) {
  const { state, retry } = useText(unit.rulePath);
  const content = useMemo(() => {
    if (state?.text === undefined) return null;
    const doc = new DOMParser().parseFromString(
      marked.parse(state.text),
      "text/html",
    );
    const title = doc.body.firstElementChild;
    if (title?.matches("h1")) {
      if (title.textContent.trim() === unit.name) {
        title.remove();
      } else {
        const articleTitle = doc.createElement("h2");
        articleTitle.append(...title.childNodes);
        title.replaceWith(articleTitle);
      }
    }
    const headings = Array.from(
      doc.body.querySelectorAll("h2"),
      (heading, index) => {
        heading.id = "section-" + (index + 1);
        heading.tabIndex = -1;
        return { id: heading.id, label: heading.textContent };
      },
    );
    for (const link of doc.body.querySelectorAll("a[href]")) {
      const href = link.getAttribute("href");
      if (href.startsWith("#")) continue;
      const url = new URL(
        href,
        new URL("/" + unit.rulePath, window.location.href),
      );
      if (url.origin === window.location.origin && archivedVisual.test(url.pathname)) {
        link.replaceWith(link.textContent + "（" + archiveNotice + "）");
        continue;
      }
      if (!["http:", "https:"].includes(url.protocol)) {
        link.removeAttribute("href");
        continue;
      }
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    return { headings, html: doc.body.innerHTML };
  }, [state, unit.rulePath, unit.name]);
  const [active, setActive] = useState(null);
  useEffect(() => {
    if (!content) return;
    const anchors = content.headings.map(({ id }) =>
      document.getElementById(id),
    );
    const update = () => {
      const visible = anchors.findLast(
        (heading) => heading?.getBoundingClientRect().top < 130,
      );
      setActive(visible?.id || null);
    };
    const observer = new IntersectionObserver(update, {
      rootMargin: "-125px 0px -65% 0px",
    });
    anchors.forEach((heading) => {
      if (heading) observer.observe(heading);
    });
    update();
    return () => observer.disconnect();
  }, [content]);
  if (!content)
    return <LoadFeedback state={state} retry={retry} subject="规则原文" />;
  return (
    <div className="reading-grid">
      <aside className="reading-aside">
        <details className="mobile-contents">
          <summary>文章目录</summary>
          <Contents headings={content.headings} active={active} />
        </details>
        <div className="desktop-contents">
          <p>文章目录</p>
          <Contents headings={content.headings} active={active} />
          <a href={"/" + unit.rulePath}>规则原文</a>
          <a href={"/" + unit.manifestPath}>机器元数据</a>
        </div>
      </aside>
      <ArticleBody html={content.html} />
    </div>
  );
}

const ArticleBody = memo(function ArticleBody({ html }) {
  function followHeading(event) {
    const href = event.target.closest("a")?.getAttribute("href");
    if (!href?.startsWith("#") || href.startsWith("#/")) return;
    event.preventDefault();
    document.getElementById(href.slice(1))?.scrollIntoView({ block: "start" });
  }
  return (
    <article
      className="article"
      onClick={followHeading}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

function Contents({ headings, active }) {
  return (
    <nav aria-label="文章章节">
      {headings.map(({ id, label }) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={active === id ? "location" : undefined}
          onClick={(event) => {
            event.preventDefault();
            const heading = document.getElementById(id);
            heading?.focus({ preventScroll: true });
            heading?.scrollIntoView({ block: "start" });
          }}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

function Source({ unit }) {
  const paths = [
    ...new Set([
      ...unit.implementationFiles,
      ...[
        ...unit.recommendedExamples,
        ...unit.avoidExamples,
        ...unit.comparisonExamples,
      ].map((example) => example.sourcePath),
    ]),
  ];
  const [path, setPath] = useState(paths[0]);
  const [wrapped, setWrapped] = useState(true);
  const [notice, setNotice] = useState(null);
  const { state, retry } = useText(path);
  async function copy() {
    try {
      await navigator.clipboard.writeText(state.text);
      setNotice({ path, label: "已复制当前文件" });
    } catch {
      setNotice({ path, label: "无法访问剪贴板，可选中下方代码复制。" });
    }
  }
  return (
    <section className="source-section" aria-labelledby="source-heading">
      <div className="section-heading">
        <h2 id="source-heading">把实现带走</h2>
        <div className="stage-tools">
          <button aria-pressed={wrapped} onClick={() => setWrapped(!wrapped)}>
            源码折行
          </button>
          <button onClick={copy} disabled={state?.text === undefined}>
            复制源码
          </button>
        </div>
      </div>
      <label>
        源码文件
        <select
          value={path}
          onChange={(event) => {
            setPath(event.target.value);
            setNotice(null);
          }}
        >
          {paths.map((file) => (
            <option key={file} value={file}>
              {file.replace(/^knowledge\//, "")}
            </option>
          ))}
        </select>
      </label>
      <p className="source-status" role="status">
        {notice?.path === path ? notice.label : ""}
      </p>
      {state?.text === undefined ? (
        <LoadFeedback state={state} retry={retry} subject="源码" />
      ) : (
        <pre
          className={wrapped ? "wrap-code" : ""}
          tabIndex={0}
          aria-label="当前文件源码"
        >
          <code>{state.text}</code>
        </pre>
      )}
      <a className="muted" href={"/" + path} target="_blank" rel="noreferrer">
        {path}
      </a>
    </section>
  );
}

function Verification({ unit }) {
  const evidence = unit.verificationEvidence ?? [];
  const records = evidence.filter(({ path }) => !archivedVisual.test(path));
  return (
    <section>
      <h2>来源、依赖与验收</h2>
      <p>
        原始证据 {unit.evidenceLevel} · 规则审核{" "}
        <strong>{unit.reviewStatus}</strong> · 实现验证{" "}
        {unit.demoVerificationStatus}
      </p>
      <div className="references-grid">
        <div>
          <h3>原始来源</h3>
          {unit.sourceReferences.map((source, index) => (
            <p key={index}>
              {source.printedPage ? (
                <span>
                  {source.author} · {source.sectionTitle} · 印刷页{" "}
                  {source.printedPage}
                </span>
              ) : (
                <a href={source.locator} target="_blank" rel="noreferrer">
                  {source.author} · {source.section}
                </a>
              )}
              <small>{source.verification}</small>
            </p>
          ))}
        </div>
        <div>
          <h3>实际依赖</h3>
          {unit.libraries.length ? (
            unit.libraries.map((library) => (
              <p key={library.name}>
                {library.name} · {library.usageStatus}
              </p>
            ))
          ) : (
            <p>原生 CSS / Web API</p>
          )}
          <a href="/catalog/library-registry.json">查看依赖版本与授权信息</a> ·{" "}
          <a href="/libraries/bundled-licenses.md">发行包许可全文</a>
        </div>
      </div>
      {evidence.length ? (
        <details>
          <summary>运行记录与验收证据</summary>
          {records.map(({ path, label }) => (
            <p key={path}>
              <a href={"/" + path}>{label}</a>
            </p>
          ))}
          {records.length < evidence.length && <p>{archiveNotice}。</p>}
        </details>
      ) : (
        <p>此单元的浏览器验收仍在进行。</p>
      )}
    </section>
  );
}

function RelatedPractice({ entry }) {
  const family = familyIndex.families.find(
    (group) =>
      group.startHere === entry.id ||
      group.companionKnowledge.some((item) => item.id === entry.id),
  );
  if (!family) return null;
  const related = [
    { id: family.startHere },
    ...family.companionKnowledge,
  ].filter(({ id }) => id !== entry.id && entriesById.has(id));
  return (
    <section className="related-practice">
      <h2>同组练习</h2>
      <p>{family.decision}</p>
      <ul>
        {related.map(({ id }) => (
          <li key={id}>
            <a href={detailLink(entriesById.get(id))}>
              {entriesById.get(id).name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Detail({ entry }) {
  const [loaded, setLoaded] = useState(null);
  const [attempt, retry] = useState(0);
  const [variant, setVariant] = useState("comparison");
  useEffect(() => {
    let current = true;
    loadManifest(entry.id).then(
      (unit) => {
        if (current) setLoaded({ attempt, unit });
      },
      () => {
        if (current) setLoaded({ attempt, failed: true });
      },
    );
    return () => {
      current = false;
    };
  }, [entry.id, attempt]);
  const state = loaded?.attempt === attempt ? loaded : null;
  const unit = state?.unit;
  return (
    <>
      <header className="detail-heading">
        <a className="back" href="#/">
          全部知识
        </a>
        <p className="eyebrow">
          {kinds[entry.kind] || entry.kind} / {entry.id}
        </p>
        <h1>{entry.name}</h1>
        <p className="intro">{entry.summary}</p>
        <div className="evidence-strip">
          <span>{entry.evidenceLevel}</span>
          <span>规则审核：{entry.reviewStatus}</span>
          <span>实现：{entry.demoVerificationStatus}</span>
        </div>
      </header>
      {unit ? (
        <>
          <section className="lab-section">
            <div className="section-heading">
              <h2>案例实验</h2>
              <div className="view-tabs" aria-label="案例视图">
                {viewModes.map(([mode, label]) => (
                  <button
                    key={mode}
                    aria-pressed={variant === mode}
                    onClick={() => setVariant(mode)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <Suspense fallback={<p role="status">正在加载实验台…</p>}>
              <ExampleStage key={variant} unit={unit} variant={variant} />
            </Suspense>
            {unit.comparisonExamples.length > 1 && (
              <div className="additional-examples">
                <h3>更多独立对照</h3>
                {unit.comparisonExamples.slice(1).map((example) => (
                  <p key={example.id}>
                    <a
                      href={"/" + example.path}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {example.description}
                    </a>
                  </p>
                ))}
              </div>
            )}
          </section>
          <Reading unit={unit} />
          <RelatedPractice entry={entry} />
          <Source unit={unit} />
          <Verification unit={unit} />
        </>
      ) : (
        <LoadFeedback
          state={state}
          retry={() => retry((value) => value + 1)}
          subject="知识详情"
        />
      )}
    </>
  );
}

function Catalog({ kind, setKind, query, setQuery }) {
  const tokens = normalized(query).trim().split(/\s+/).filter(Boolean);
  const candidates =
    kind === "all" ? entries : groups.find(([type]) => type === kind)[1];
  const results = candidates
    .map((entry) => {
      const title = normalized(entry.name);
      const components = entry.componentTypes || [];
      const score = tokens.reduce((weight, word) => {
        if (weight < 0) return weight;
        if (title.includes(word) || entry.id === word) return weight + 5;
        if (
          components.some((component) => normalized(component).includes(word))
        )
          return weight + 3;
        if (entry.id.includes(word)) return weight + 2;
        return normalized(entry.summary).includes(word) ? weight + 1 : -1;
      }, 0);
      return { entry, components, score };
    })
    .filter(({ score }) => score >= 0)
    .sort((a, b) => b.score - a.score);
  return (
    <>
      <header className="catalog-heading">
        <p className="eyebrow">THE DESIGN ENGINEERING FIELD GUIDE</p>
        <h1>
          好的设计经验，
          <br />
          <span>应当可以运行。</span>
        </h1>
        <p className="intro">
          读懂规则，操作正反案例，把经过验证的实现带回项目。
        </p>
        <a href="/reports/component-interactions/index.html">查看逐条交互验收</a>
      </header>
      <div className="catalog-controls">
        <div className="filter-tabs" aria-label="知识分类">
          {[["all", "全部"], ...Object.entries(kinds)].map(([value, label]) => (
            <button
              key={value}
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="search-label">
          <span>搜索知识</span>
          <input
            type="search"
            placeholder="名称、ID 或组件…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <p className="catalog-count" role="status">
        {results.length} 条知识
      </p>
      <section className="catalog-list">
        {results.map(({ entry, components }) => (
          <article className="knowledge-row" key={entry.id}>
            <div className="knowledge-meta">
              <span className="eyebrow">{kinds[entry.kind]}</span>
              <h2>
                <a href={detailLink(entry)}>{entry.name}</a>
              </h2>
              <p>{entry.summary}</p>
              {components.length > 0 && (
                <ul className="component-tags" aria-label="相关组件">
                  {components.map((component) => (
                    <li
                      key={component}
                      data-match={
                        tokens.some((token) =>
                          normalized(component).includes(token),
                        ) || undefined
                      }
                    >
                      {component}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <a
              className="read-link"
              href={detailLink(entry)}
              aria-label={"打开对照案例：" + entry.name}
            >
              打开对照案例
            </a>
          </article>
        ))}
        {!results.length && (
          <div className="empty">
            <h2>没有匹配的知识</h2>
            <button
              onClick={() => {
                setQuery("");
                setKind("all");
              }}
            >
              重置筛选
            </button>
          </div>
        )}
      </section>
    </>
  );
}

function App() {
  const [route, setRoute] = useState(location.hash);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [nav, setNav] = useState(false);
  const main = useRef(null);
  const navToggle = useRef(null);
  const sidebar = useRef(null);
  const id = route.startsWith("#/knowledge/")
    ? route.slice("#/knowledge/".length)
    : "";
  const entry = entriesById.get(id);
  useEffect(() => {
    let frame = 0;
    function change() {
      setRoute(location.hash);
      setNav(false);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        main.current?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      });
    }
    addEventListener("hashchange", change);
    return () => {
      removeEventListener("hashchange", change);
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    if (!nav) return;
    const viewport = matchMedia("(max-width: 760px)");
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sidebar.current?.querySelector(".nav-home")?.focus();
    const resize = () => {
      if (!viewport.matches) setNav(false);
    };
    viewport.addEventListener("change", resize);
    resize();
    return () => {
      document.body.style.overflow = overflow;
      viewport.removeEventListener("change", resize);
    };
  }, [nav]);

  function navigateKeyboard(event) {
    if (!nav) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setNav(false);
      navToggle.current?.focus();
    }
    if (event.key === "Tab") {
      const visible = Array.from(
        sidebar.current.querySelectorAll("a[href],summary"),
      ).filter((element) => element.getClientRects().length);
      const first = navToggle.current;
      const last = visible.at(-1);
      if (
        event.shiftKey
          ? document.activeElement === first
          : document.activeElement === last
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
  }

  return (
    <>
      <a
        className="skip-link"
        inert={nav}
        href="#workspace"
        onClick={(event) => {
          event.preventDefault();
          main.current.focus();
        }}
      >
        跳到主内容
      </a>
      <button
        ref={navToggle}
        className="mobile-nav"
        aria-controls="knowledge-navigation"
        aria-expanded={nav}
        onKeyDown={navigateKeyboard}
        onClick={() => setNav(!nav)}
      >
        知识导航
      </button>
      <aside
        id="knowledge-navigation"
        ref={sidebar}
        aria-label="知识导航"
        className={"sidebar " + (nav ? "nav-open" : "")}
        onKeyDown={navigateKeyboard}
        onClick={(event) => {
          if (!nav || event.target.closest("a")?.hash !== location.hash) return;
          setNav(false);
          navToggle.current?.focus();
        }}
      >
        <a className="brand" href="#/">
          <span className="brand-symbol">f.</span>
          <span>
            Fieldnotes<small>前端设计知识系统</small>
          </span>
        </a>
        <a className={"nav-home " + (entry ? "" : "current")} href="#/">
          知识目录 <span>{entries.length}</span>
        </a>
        {groups.map(([type, members]) => (
          <details
            className="nav-section"
            key={type + (entry?.kind === type ? "-current" : "")}
            open={entry?.kind === type || undefined}
          >
            <summary>
              {kinds[type]} <span>{members.length}</span>
            </summary>
            {members.map((item) => (
              <a
                key={item.id}
                href={detailLink(item)}
                aria-current={id === item.id ? "page" : undefined}
              >
                {item.name}
              </a>
            ))}
          </details>
        ))}
        <footer>
          <a href="/catalog/knowledge-index.json">全量机器索引</a>
        </footer>
      </aside>
      <main
        id="workspace"
        className="workspace"
        ref={main}
        tabIndex={-1}
        inert={nav}
      >
        {entry ? (
          <Detail key={id} entry={entry} />
        ) : id ? (
          <section className="empty">
            <h1>找不到这条知识</h1>
            <a href="#/">返回知识目录</a>
          </section>
        ) : (
          <Catalog
            kind={kind}
            setKind={setKind}
            query={query}
            setQuery={setQuery}
          />
        )}
        <footer className="page-footer">Fieldnotes · 前端设计知识</footer>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
