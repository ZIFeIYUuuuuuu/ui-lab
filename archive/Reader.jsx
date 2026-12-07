import React, { useEffect, useRef, useState } from "react";
import { marked } from "marked";
import { loadManifest, loadText } from "../demo-lab/src/registry.js";
import ArticleExamples from "./ArticleExamples.jsx";
import { Signal } from "./Signal.jsx";
import "./reader.css";

const exampleHeadings = new Set([
  "当前可操作示例",
  "在样例中找这条线索",
  "试出两种做法的差别",
  "打开对应实例",
  "亲手复验",
]);

function prepareArticle(text, unit) {
  const parsed = new DOMParser().parseFromString(
    marked.parse(text),
    "text/html",
  );
  const body = parsed.body;
  if (body.firstElementChild?.matches("h1")) body.firstElementChild.remove();

  const base = new URL("/" + unit.rulePath, window.location.href);
  for (const anchor of body.querySelectorAll("a[href]")) {
    const href = anchor.getAttribute("href");
    const url = new URL(
      href.startsWith("#/knowledge/")
        ? "/archive/#/" + href.slice("#/knowledge/".length)
        : href,
      base,
    );
    if (!["http:", "https:"].includes(url.protocol)) {
      anchor.removeAttribute("href");
      continue;
    }
    if (
      import.meta.env.DEV &&
      url.origin === location.origin &&
      url.pathname.startsWith("/knowledge/") &&
      /\.(jsx|css|md|json)$/.test(url.pathname)
    ) {
      url.search = "?fieldnotes-source";
    }
    anchor.href = url.href;
  }

  // These legacy reference paragraphs repeat the very links now in the live
  // example. Keep their original text and targets together below its controls.
  const exampleReferences = [];
  let intro = "",
    provenance = "";
  const sections = [];
  for (const node of body.children) {
    if (node.matches("h2")) {
      sections.push({
        id: "rule-section-" + sections.length,
        title: node.textContent.trim(),
        blocks: [],
      });
    } else if (
      node.matches("p") &&
      /^(推荐入口[：:]|对应 Example)/.test(node.textContent.trim()) &&
      node.querySelector('a[href*="/examples/"]')
    ) {
      exampleReferences.push(node.outerHTML);
    } else if (sections.length) {
      sections.at(-1).blocks.push(node.outerHTML);
    } else if (
      node.matches("blockquote") &&
      node.textContent.trim().startsWith("原始证据")
    ) {
      provenance = node.outerHTML;
    } else {
      intro += node.outerHTML;
    }
  }

  let exampleSection = sections.find((section) =>
    exampleHeadings.has(section.title),
  );
  if (!exampleSection) {
    exampleSection = { id: "rule-examples", title: "交互示例", blocks: [] };
    sections.splice(Math.min(1, sections.length), 0, exampleSection);
  } else if (sections[0] === exampleSection && sections.length > 1) {
    // Older records introduce their demo before the problem it illustrates.
    sections.splice(0, 1);
    sections.splice(1, 0, exampleSection);
  }
  exampleSection.blocks.push(...exampleReferences);
  return { unit, intro, provenance, sections, exampleSection };
}

function Html({ html }) {
  return html ? (
    <div className="article-text" dangerouslySetInnerHTML={{ __html: html }} />
  ) : null;
}

function SourceNotes({ doc }) {
  const sources = doc.unit.sourceReferences || [];
  if (!sources.length && !doc.provenance) return null;
  return (
    <details className="sources">
      <summary>
        来源与记录{sources.length ? "（" + sources.length + "）" : ""}
      </summary>
      <Html html={doc.provenance} />
      <ul>
        {sources.map((source, i) => {
          const href = [source.locator, source.articleUrl].find((link) =>
            /^https?:\/\//i.test(link || ""),
          );
          const label = [
            source.author,
            source.sectionTitle ||
              source.section ||
              source.articleId ||
              source.sourceId,
            source.printedPage && "印刷页 " + source.printedPage,
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <li key={i}>
              {href ? (
                <a href={href} target="_blank" rel="noreferrer">
                  {label} ↗
                </a>
              ) : (
                label
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export default function Reader({ entry, kindName, saved, onToggle }) {
  const [attempt, setAttempt] = useState(0);
  const [doc, setDoc] = useState(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState("");
  const compactContents = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    async function read() {
      try {
        const unit = await loadManifest(entry.id);
        if (controller.signal.aborted) return;
        const text = await loadText(unit.rulePath, controller.signal);
        if (!controller.signal.aborted) setDoc(prepareArticle(text, unit));
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    read();
    return () => controller.abort();
  }, [entry.id, attempt]);

  useEffect(() => {
    if (!doc) return;
    const headings = doc.sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);
    function update() {
      const current =
        headings.findLast((h) => h.getBoundingClientRect().top <= 115) ||
        headings[0];
      setActive(current?.id || "");
    }
    const observer = new IntersectionObserver(update, {
      rootMargin: "-80px 0px -45% 0px",
    });
    headings.forEach((h) => observer.observe(h));
    update();
    return () => observer.disconnect();
  }, [doc]);
  function jump(id) {
    if (compactContents.current) compactContents.current.open = false;
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }
  const contents = doc?.sections.map((s) => (
    <button
      type="button"
      key={s.id}
      aria-current={s.id === active ? "location" : undefined}
      onClick={() => jump(s.id)}
    >
      {s.title}
    </button>
  ));

  return (
    <article className="document" aria-labelledby="doc-title">
      <header className="doc-cover">
        <div className="cover-copy">
          <div className="cover-meta">
            <span>{kindName}</span>
            <code>{entry.id}</code>
          </div>
          <h1 id="doc-title" tabIndex="-1">
            {entry.name}
          </h1>
        </div>
        <div className="cover-print" aria-hidden="true">
          <Signal channel={entry.id} />
        </div>
      </header>
      <div className="doc-deck">
        <p>{entry.summary}</p>
        <button
          type="button"
          className="save"
          aria-pressed={saved}
          onClick={() => onToggle(entry.id)}
        >
          <span aria-hidden="true">{saved ? "★" : "☆"}</span>
          {saved ? "已收藏" : "收藏"}
        </button>
      </div>
      {failed ? (
        <div className="doc-notice" role="alert">
          文章暂时无法读取。
          <button onClick={() => setAttempt(attempt + 1)}>重新读取</button>
        </div>
      ) : !doc ? (
        <p className="doc-notice" role="status">
          正在读取文章…
        </p>
      ) : (
        <>
          <div className="compact-nav">
            <details ref={compactContents}>
              <summary>文章目录</summary>
              <nav aria-label="跳到文章章节">{contents}</nav>
            </details>
            <button onClick={() => jump(doc.exampleSection.id)}>
              试示例 ↓
            </button>
          </div>
          <div className="reading-grid">
            <div className="manuscript">
              <Html html={doc.intro} />
              {doc.sections.map((section) => {
                const isExample = section === doc.exampleSection;
                return (
                  <section
                    className={"chapter" + (isExample ? " practice" : "")}
                    key={section.id}
                  >
                    <h2 id={section.id} tabIndex="-1">
                      {section.title}
                    </h2>
                    {isExample ? (
                      <>
                        <Html html={section.blocks[0]} />
                        <ArticleExamples unit={doc.unit} />
                        {section.blocks.length > 1 && (
                          <details className="original-links">
                            <summary>原文中的示例说明</summary>
                            <Html html={section.blocks.slice(1).join("")} />
                          </details>
                        )}
                      </>
                    ) : (
                      <Html html={section.blocks.join("")} />
                    )}
                  </section>
                );
              })}
              <SourceNotes doc={doc} />
            </div>
            <aside className="outline" aria-label="本篇导航">
              <div className="outline-heading">
                <h2>本篇目录</h2>
                <button
                  className="try-link"
                  onClick={() => jump(doc.exampleSection.id)}
                >
                  试示例 <span aria-hidden="true">↘</span>
                </button>
              </div>
              <nav aria-label="跳到文章章节">{contents}</nav>
            </aside>
          </div>
        </>
      )}
    </article>
  );
}
