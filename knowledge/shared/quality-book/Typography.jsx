import DemoTheme from "../DemoTheme.jsx";
import { ScrollArea as ReadingScroll } from "@mantine/core";
import React, { useId, useLayoutEffect, useRef, useState } from "react";
import "./typography.css";

const essay =
  "把印张放在窗边校对。先读完一段，再沿着行尾回到下一行开头。如果列宽超过视线能够追踪的范围，读者就容易丢掉下一行。剪裁插图与文字要分别设定边界，因为它们承担不同的阅读任务。";

export function RoleScale({ avoid }) {
  const [role, setRole] = useState("正文");
  const values = avoid
    ? { 标题: 25, 正文: 20, 版次: 18 }
    : { 标题: 26, 正文: 16, 版次: 12 };
  return (
    <>
      <label>
        核对文字角色{" "}
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          {Object.keys(values).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <div className="fn-paper typ-sample">
        {Object.entries(values).map(([name, size]) => (
          <div
            key={name}
            data-current={name === role}
            style={{ fontSize: size }}
          >
            {
              {
                标题: "夏季印刷记录",
                正文: "本期刊印三百份，使用两种装订方式。",
                版次: "二版 · 第四次校样",
              }[name]
            }
          </div>
        ))}
      </div>
      <output>
        {role} · {values[role]} px
      </output>
    </>
  );
}

function WidthSlider({ width, setWidth }) {
  return (
    <label>
      容器宽度 {width}px{" "}
      <input
        type="range"
        aria-label="容器宽度"
        min="165"
        max="660"
        value={width}
        onChange={(e) => setWidth(+e.target.value)}
      />
    </label>
  );
}

function lineReadout(element) {
  const node = element.firstChild;
  if (!node) return [];
  const range = new Range();
  const counts = new Map();
  for (let i = 0; i < node.length; i += 1) {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const { top, width } = range.getBoundingClientRect();
    if (width > 0) counts.set(top, (counts.get(top) || 0) + 1);
  }
  return [...counts.values()];
}

function useLineReadout(element) {
  const [lines, setLines] = useState([]);
  useLayoutEffect(() => {
    const node = element.current;
    const measure = () => setLines(lineReadout(node));
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    document.fonts.ready.then(() => {
      if (element.current === node) measure();
    });
    measure();
    return () => observer.disconnect();
  }, [element]);
  return lines;
}

const latinEssay =
  "The proof returned from the press with two changes. The caption needed room to breathe, and the body copy was too long for a single column. We split the caption from the image and set a shorter measure for the notes so the reader could find the next line without losing their place. ";
export function LineMeasure({ avoid }) {
  const [locale, setLocale] = useState("latin");
  const [width, setWidth] = useState(560);
  const article = useRef(null);
  const lines = useLineReadout(article);
  return (
    <>
      <div className="fn-controls">
        <WidthSlider width={width} setWidth={setWidth} />
        <label>
          样本文字{" "}
          <select value={locale} onChange={(e) => setLocale(e.target.value)}>
            <option value="latin">英文印刷说明</option>
            <option value="chinese">中文印刷说明</option>
          </select>
        </label>
      </div>
      <DemoTheme>
        <ReadingScroll h={140}>
          <article
            className="fn-paper typ-sample"
            style={{ width, maxWidth: "100%" }}
          >
            <div className="typ-print-stamp" aria-hidden="true">
              印 刷 手 札
            </div>
            <p
              ref={article}
              lang={locale === "latin" ? "en" : "zh-CN"}
              style={{
                fontSize: 15,
                maxWidth: avoid ? "none" : locale === "latin" ? "48ch" : "30em",
              }}
            >
              {locale === "latin" ? latinEssay + latinEssay : essay + essay}
            </p>
          </article>
        </ReadingScroll>
      </DemoTheme>
      <output>
        实际 {lines.length} 行 · 首行 {lines[0] || 0}{" "}
        {locale === "latin" ? "个字符" : "字"}
      </output>
    </>
  );
}

function AlignedTitle({ avoid, size, children, className = "" }) {
  return (
    <div
      className={"typ-baseline-row " + className}
      style={{ alignItems: avoid ? "center" : "baseline" }}
    >
      <strong style={{ fontSize: size }}>{children}</strong>
      <span>卷 02 / 4</span>
    </div>
  );
}

export function BaselinePair({ avoid }) {
  const [size, setSize] = useState(30);
  const [showGuide, setGuide] = useState(false);
  return (
    <>
      <div className="fn-controls">
        <label>
          标题字号 {size}px{" "}
          <input
            type="range"
            min="16"
            max="38"
            value={size}
            onChange={(e) => setSize(+e.target.value)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={showGuide}
            onChange={(e) => setGuide(e.target.checked)}
          />
          标出母线
        </label>
      </div>
      <div className="fn-paper typ-sample" data-guide={showGuide}>
        <AlignedTitle size={size} avoid={avoid}>
          Archive H
        </AlignedTitle>
      </div>
      <output>当前对齐 · {avoid ? "盒子中线" : "字形基线"}</output>
    </>
  );
}

export function LeadingControl({ avoid }) {
  const [fontSize, setFontSize] = useState(17);
  const [narrow, setNarrow] = useState(false);
  const lineHeight = avoid ? 1.12 : narrow ? 1.5 : 1.75;
  return (
    <>
      <div className="fn-controls">
        <label>
          正文字号 {fontSize}px{" "}
          <input
            type="range"
            min="13"
            max="23"
            value={fontSize}
            onChange={(e) => setFontSize(+e.target.value)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={narrow}
            onChange={(e) => setNarrow(e.target.checked)}
          />
          窄列
        </label>
      </div>
      <p
        className="fn-paper"
        style={{
          width: narrow ? 207 : 440,
          maxWidth: "100%",
          fontSize,
          lineHeight,
        }}
      >
        {essay}
      </p>
      <output>实际行高 {(fontSize * lineHeight).toFixed(1)} px</output>
    </>
  );
}

export function LinkPlacement({ avoid }) {
  const notes = useId();
  const [context, setContext] = useState("reading");
  const [opened, setOpened] = useState(false);
  const displayClass =
    !avoid && context === "reading" ? "typ-inline-link" : "typ-subtle-link";
  return (
    <>
      <label>
        交互位置{" "}
        <select
          value={context}
          onChange={(e) => {
            setContext(e.target.value);
            setOpened(false);
          }}
        >
          <option value="reading">正文内嵌链接</option>
          <option value="tools">工具区</option>
        </select>
      </label>
      <div className="fn-paper typ-sample">
        {context === "reading" && "查阅各印次前，请先阅读"}
        <a
          className={displayClass}
          href={"#" + notes}
          onClick={(e) => {
            e.preventDefault();
            setOpened(true);
          }}
        >
          校样注记
        </a>
        {context === "reading" && "，并和当前印本核对。"}
        {opened && (
          <p id={notes} role="status">
            批注记录 · 纸张规格 A5，装订方式骑马钉。
          </p>
        )}
      </div>
    </>
  );
}

export function BaselineLayout({ avoid }) {
  const [width, setWidth] = useState(340);
  const [long, setLong] = useState(false);
  return (
    <>
      <WidthSlider width={width} setWidth={setWidth} />
      <label>
        <input
          type="checkbox"
          checked={long}
          onChange={(e) => setLong(e.target.checked)}
        />
        加入长标题
      </label>
      <div className="fn-paper typ-sample" style={{ width, maxWidth: "100%" }}>
        <AlignedTitle
          size={25}
          avoid={avoid}
          className={avoid ? "" : "typ-wrap-title"}
        >
          {long ? "再版之前，重新检查装订说明" : "重印目录"}
        </AlignedTitle>
        <p className={avoid ? "" : "typ-readable-note"}>{essay}</p>
      </div>
    </>
  );
}

export function RhythmInspection({ avoid }) {
  const [width, setWidth] = useState(480);
  const [large, setLarge] = useState(false);
  const element = useRef(null);
  const lines = useLineReadout(element);
  const firstLine = lines[0] || 0;
  return (
    <>
      <WidthSlider width={width} setWidth={setWidth} />
      <label>
        <input
          type="checkbox"
          checked={large}
          onChange={(e) => setLarge(e.target.checked)}
        />
        放大正文
      </label>
      <div className="fn-paper typ-sample" style={{ width, maxWidth: "100%" }}>
        <p
          ref={element}
          style={{
            fontSize: large ? 22 : 14,
            maxWidth: avoid ? "none" : "28em",
            lineHeight: avoid ? 1.12 : 1.65,
          }}
        >
          {essay}
          {essay}
        </p>
      </div>
      <output>
        首行 {firstLine} 字 ·{" "}
        {firstLine > 28 ? "长行需复验" : "首行在案例的 28 字检查线内"}
      </output>
    </>
  );
}

function EditorialTypeStack({ avoid, density, repeated }) {
  const title = density === "compact" ? 21 : 26;
  return (
    <article className="typ-sample fn-paper editorial-type-stack">
      <small className="typ-eyebrow">印刷笔记 · WINTER ISSUES</small>
      <h3 style={{ fontSize: avoid ? 18 : title }}>再版印刷指南</h3>
      <p
        style={{
          fontSize: avoid ? 18 : 16,
          maxWidth: avoid ? "none" : "34em",
          lineHeight: avoid ? 1.25 : 1.65,
        }}
      >
        {repeated ? essay + essay : essay}
      </p>
      <footer style={{ fontSize: avoid ? 18 : 12 }}>最后校对 · 08:15</footer>
    </article>
  );
}

export function TypeStackRecipe({ avoid }) {
  const [density, setDensity] = useState("normal");
  const [repeated, setRepeated] = useState(false);
  return (
    <>
      <div className="fn-controls">
        <label>
          面板密度{" "}
          <select value={density} onChange={(e) => setDensity(e.target.value)}>
            <option value="normal">通用页面</option>
            <option value="compact">紧凑侧栏</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={repeated}
            onChange={(e) => setRepeated(e.target.checked)}
          />
          长正文
        </label>
      </div>
      <EditorialTypeStack avoid={avoid} density={density} repeated={repeated} />
    </>
  );
}
