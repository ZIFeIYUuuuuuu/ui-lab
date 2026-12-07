import { showHoverStudy } from "./hover-study.js";
import terms from "./index.json";
const $ = (id) => document.getElementById(id);
function el(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text ?? "";
  return item;
}
function heading(term) {
  const title = term.title.split(" 图片像")[0];
  const match = title.match(/^(.+?) ([A-Za-z].*)$/);
  if (!match) return el("span", title);
  const [, name, english] = match;
  const label = el("span", name);
  label.append(" ", el("small", english));
  return label;
}
let current;
const termButtons = new Map();
function render() {
  const query = $("q").value.trim().toLowerCase();
  const results = terms.filter((t) =>
    [t.title, t.scene, t.explain, t.pitfall].some((s) =>
      s.toLowerCase().includes(query),
    ),
  );
  $("count").textContent = results.length + " 个词条";
  $("choices").replaceChildren();
  termButtons.clear();
  for (const term of results) {
    const b = el("button");
    b.append(heading(term));
    termButtons.set(term, b);
    b.setAttribute("aria-current", term === current);
    b.onclick = () => show(term);
    $("choices").append(b);
  }
  if (!results.includes(current)) {
    if (results.length) show(results[0]);
    else {
      current = null;
      $("detail").replaceChildren(
        el("p", "没有匹配的词条，可以试试「图片」「抽屉」或英文名称。"),
      );
    }
  }
}
function show(t) {
  termButtons.get(current)?.setAttribute("aria-current", "false");
  current = t;
  termButtons.get(t)?.setAttribute("aria-current", "true");
  const d = $("detail");
  if (t.case === "interaction/hover-fill") {
    showHoverStudy(d, t);
    return;
  }
  const title = t.title.split(" 图片像")[0];
  const h2 = el("h2");
  h2.append(heading(t));
  const study = el("div");
  study.className = "term-study";
  const subject = el("h3", t.subject);
  const scene = el("p", t.scene);
  const pair = el("div");
  pair.className = "term-examples";
  const versions = [
    ["正例", t.demo],
    ["反例", t.demo.replace("/recommended/", "/avoid/")],
  ];
  for (const [label, path] of versions) {
    const figure = el("figure");
    const caption = el("figcaption", label);
    const frame = el("iframe");
    frame.title = title + " · " + label;
    frame.src = "/" + path + "?preview=terms";
    const reset = el("button", "重置");
    reset.type = "button";
    reset.setAttribute("aria-label", "重置" + label);
    reset.onclick = () => { frame.src = frame.src; };
    caption.append(reset);
    figure.append(caption, frame);
    pair.append(figure);
  }
  const observation = el("p");
  observation.append(el("strong", "反例里"), " " + t.pitfall);
  const viewingCue = t.watch ? el("p", t.watch) : null;
  observation.className = "term-observation";
  const slow = el("details");
  slow.append(el("summary", "慢放对照操作"));
  slow.append(el("p", "左边为正例，右边为反例。"));
  const video = el("video");
  video.controls = true;
  video.playsInline = true;
  video.preload = "none";
  video.muted = true;
  video.setAttribute("aria-label", title + " · 正反例操作慢放");
  video.src = "/" + t.video;
  video.poster = "/" + t.video.replace(/\.mp4$/, ".jpg");
  video.defaultPlaybackRate = .5;
  video.playbackRate = .5;
  slow.append(video);
  slow.ontoggle = () => { if (!slow.open) video.pause(); };
  const more = el("details");
  more.append(el("summary", "实现与延伸阅读"), el("p", t.technique));
  study.append(h2, el("p", t.explain), subject, scene);
  if (viewingCue) study.append(viewingCue);
  study.append(pair, observation, slow);
  d.replaceChildren(study);
  const prompt =
    "请在当前组件实现「" +
    title +
    "」。参考 " +
    t.code +
    "。验收动作：" +
    t.scene +
    "。检查这个反例：" +
    t.pitfall;
  const copy = el("button", "复制提示词");
  copy.onclick = async () => {
    await navigator.clipboard.writeText(prompt);
    copy.textContent = "已复制";
  };
  const use = el("a", "用这个词做动效");
  use.href = "/workbench/motion/?term=" + encodeURIComponent(t.title);
  more.append(copy);
  const article = el("a", "案例文章");
  article.href = "/#/knowledge/" + t.case;
  const source = el("a", "原始出处");
  source.href = t.source;
  const links = el("footer");
  links.append(source, use);
  study.append(links, more);
  more.append(" · ", article);
  const code = el("pre");
  more.append(code);
  more.addEventListener("toggle", async () => {
    if (!more.open || code.textContent) return;
    code.textContent = "正在读取源码…";
    try {
      const response = await fetch("/" + t.code + "?fieldnotes-source");
      code.textContent = response.ok ? await response.text() : "源码暂不可用";
    } catch {
      code.textContent = "源码暂不可用";
    }
  });
}
$("q").oninput = render;
const linkedCase = new URLSearchParams(location.search).get("term");
current = terms.find(t => t.title === linkedCase || t.case === linkedCase) ?? terms.find(t => t.title.startsWith("共享元素过渡"));
render();
show(current);
