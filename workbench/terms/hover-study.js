import { attachHoverFill } from "./hover-actions.js";
import implementation from "./hover-actions.js?raw";
import actionStyles from "./hover-actions.css?raw";
import "./hover-actions.css";
import "./hover-study.css";

const portraitUrl = "/workbench/portrait/";
const movie = new URL("./media/hover-fill-slow.mp4", import.meta.url).href;
const poster = new URL("./media/hover-fill-poster.png", import.meta.url).href;

function actionGroup({ independent = false } = {}) {
  const group = document.createElement("div");
  group.className = "hover-fill-actions";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "图册操作");
  group.innerHTML = `<a href="${portraitUrl}">打开图册 <span aria-hidden="true">↗</span></a><button type="button">复制链接</button>`;
  const feedback = document.createElement("span");
  feedback.className = "hover-fill-feedback";
  feedback.setAttribute("role", "status");
  group.append(feedback);
  group.querySelector("button").onclick = async () => {
    const url = new URL(portraitUrl, location.href).href;
    try {
      await navigator.clipboard.writeText(url);
      feedback.textContent = "链接已复制";
    } catch {
      feedback.textContent = url;
    }
  };
  if (independent) {
    group.classList.add("hover-fill-independent");
    group.setAttribute("aria-label", "反例图册操作");
  } else {
    attachHoverFill(group);
  }
  return group;
}

export function showHoverStudy(article, term) {
  const study = document.createElement("div");
  study.className = "hover-study";
  study.innerHTML = `
    <h2>悬停填充 <small lang="en">Hover fill</small></h2>
    <p class="hover-lead"><span class="hover-pointer-hint">把鼠标从「打开图册」移到「复制链接」，再移回来。两组各试一次，留意跨过按钮边界的那一刻。</span><span class="hover-touch-hint">轻点按钮可以打开图册或复制链接。展开下方的慢放，可以看到鼠标折返时底色怎样跟随。</span></p>
    <div class="hover-pair">
      <figure><figcaption>共享底色</figcaption><div class="hover-stage"></div></figure>
      <figure><figcaption>反例 · 各自淡入</figcaption><div class="hover-stage counter-stage"></div></figure>
    </div>
    <h3>放进一条图册记录</h3>
    <p>只有两个操作共享底色，指针移回肖像时，底色就收起。</p>
    <div class="hover-record">
      <img src="/grace-hopper.jpg" width="52" height="62" alt="格蕾丝·霍珀的美国海军肖像">
      <div class="hover-record-title"><strong lang="en">Grace Hopper</strong><small>人物肖像图册 · 1906–1992</small></div>
    </div>
    <details class="hover-slow"><summary>慢放看一次折返</summary>
      <p>上方是共享底色，下方是反例。看指针跨过边界时：上方的灰块滑过去，下方的灰块在原地交替明灭。</p>
      <video controls playsinline muted preload="none" aria-label="上下对照的半速实录：上方共享底色，下方各自淡入"></video>
    </details>
    <footer><a class="hover-source">设计垂点原文 ↗</a><a class="hover-use">用这个词做动效 ↗</a></footer>
    <details class="hover-code"><summary>实现与延伸阅读</summary><p><a class="hover-article">案例文章</a> · <a class="hover-compare">查看并排对照</a></p><button type="button" class="hover-copy">复制实现提示词</button><pre></pre></details>`;
  study.querySelector(".hover-stage").append(actionGroup());
  study.querySelector(".counter-stage").append(actionGroup({ independent: true }));
  study.querySelector(".hover-record").append(actionGroup());
  study.querySelector(".hover-source").href = term.source;
  study.querySelector(".hover-use").href = "/workbench/motion/?term=" + encodeURIComponent(term.title);
  const video = study.querySelector("video");
  video.src = movie;
  video.poster = poster;
  study.querySelector(".hover-slow").ontoggle = event => {
    if (!event.currentTarget.open) video.pause();
  };
  study.querySelector(".hover-article").href = "/#/knowledge/" + term.case;
  study.querySelector(".hover-compare").href = "/" + term.compare;
  const prompt = [term.explain, term.scene, term.technique, implementation, actionStyles].join("\n\n");
  const copy = study.querySelector(".hover-copy");
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      copy.textContent = "提示词已复制";
    } catch {
      study.querySelector("pre").textContent = prompt;
      copy.textContent = "可在下方选取提示词";
    }
  };
  study.querySelector("pre").textContent = implementation + "\n" + actionStyles;
  article.replaceChildren(study);
}
