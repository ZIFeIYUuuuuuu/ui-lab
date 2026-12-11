const $ = selector => document.querySelector(selector);
const sources = {"open-source":"开源复用", replicated:"复刻"};
const dialog = $("dialog");
function element(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}
async function json(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url);
  return response.json();
}
function preview(item) {
  const url = "./" + item.id + "/" + (item.files?.demo || "demo.html");
  $("#preview-title").textContent = item.zhName;
  $(".bar a").href = url;
  const iframe = document.createElement("iframe");
  iframe.title = item.zhName;
  iframe.onload = () => iframe.contentWindow.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.defaultPrevented && !iframe.contentDocument.querySelector('[role="dialog"],dialog[open]')) dialog.close();
  });
  iframe.src = url + "?embed=1";
  $("#stage").replaceChildren(iframe);
  $("#refs").replaceChildren();
  $("#refs").append(element("p",item.summary),element("p",[item.name,item.source.upstreamName,item.source.license].join(" · ")));
  for (const [label, entries] of [["知识规则",(item.knowledgeRefs?.rules || [])],["动效词条",(item.knowledgeRefs?.motionTerms || [])],["源码文件",(item.files?.files || [])]]) {
    $("#refs").append(element("p", label + " · " + (entries.join("、") || "暂无")));
  }
  $("details").open = false;
  dialog.showModal();
}
$("#close").onclick = () => dialog.close();
dialog.onclose = () => $("#stage").replaceChildren();
$("#theme").onclick = event => {
  const dark = document.documentElement.dataset.uiTheme !== "dark";
  document.documentElement.dataset.uiTheme = dark ? "dark" : "light";
  event.currentTarget.textContent = dark ? "浅色模式" : "深色模式";
};
async function loadCatalog() {
  try {
    const data = await json("/api/studio/components");
    if (Array.isArray(data?.items) && data.items.length) return data;
  } catch {}
  const [{groups,categories},registry] = await Promise.all([json("./categories.json"),json("./registry.json")]);
  const items = await Promise.all(registry.items.map(async row => ({...(await json("/" + row.manifest)), featured: row.featured === true})));
  return { groups, categories, items };
}
// Classify by the component's primary task. Source names and descriptions
// can mention other tools or styles and are intentionally excluded.
const sceneRules = [
  ["AI 生图", /nano-banana|ai-(?:aspect-ratio|result-prompt|reference-image|image-|quad-image|inpaint)|生图|垫图|重绘|画幅|超分/iu],
  ["AI 生视频", /video|filmstrip|camera-orbit|subtitle|timeline-scrubber|media-volume-scrub|mini-pip-player|视频|首尾帧|运镜|胶片|字幕|媒体进度/iu],
  ["AI 对话与 Agent", /gemini|artifact|ai-(?:citation|search-sources|thinking|tool|context|branch|orb|sparkle)|model-selector|regenerate-stream|dual-model|stream-typing|chat-pill|pulse-dot-thinking|send-stop-morph|live-tps|typing-indicator|attachment-parse|思考|工具调用|流式|模型选择|引用/iu],
  ["品牌独立站", /^(?:hero|scroll-reveal)\/|bento|logo-marquee|scroll-shrink-glass-header|tilt-metallic-card|product-(?:viewer|card)|跑马灯|金属卡|液态玻璃/iu],
  ["科普与阅读", /sticky-toc|glossary|footnote|step-diagram|reading-time|article-chapter|concept-compare|text-selection-annotate|术语|脚注|步骤图解|阅读时间|章节进度|概念对照/iu],
];
const sceneBySlug = [
  ["AI 生图", /^su-(?:image-generation-panel$|shader-reveal-)/u],
  ["AI 生视频", /^(?:su-video-|cult-hover-video-player$)/u],
  ["AI 对话与 Agent", /^(?:vae-|pk-|cult-(?:ai|agent|fluid)-|su-ai-)/u],
  ["品牌独立站", /^(?:cult-hero-liquid-metal|cult-shader-lens-blur|su-scroll-image-reveal)$/u],
];
const genericScene = "通用微交互";
function classifyScene(item) {
  const slug = item.id.split("/").at(-1);
  const assigned = sceneBySlug.find(([, pattern]) => pattern.test(slug));
  if (assigned) return assigned[0];
  const title = item.id + " " + item.zhName;
  return sceneRules.find(([,pattern]) => pattern.test(title))?.[0] ?? genericScene;
}
async function init() {
  const { groups, categories, items: allItems } = await loadCatalog();
  const featuredCount = allItems.filter(item => item.featured).length;
  const hiddenCount = allItems.length - featuredCount;
  const names = new Map(categories.map(cat => [cat.id,cat]));
  const shelves = item => [item.category,...(item.secondaryCategories || [])];
  let active = "", showRules = false;
  const pool = () => showRules ? allItems : allItems.filter(item => item.featured);
  let scene = "全部";
  const byScene = new Map(allItems.map(item => [item.id, classifyScene(item)]));
  const sceneButtons = ["全部", ...sceneRules.map(([name]) => name), genericScene].map(name => {
    const button = element("button", name);
    const count = element("span", "");
    button.append(count);
    button.onclick = () => { scene = name; render(); };
    $("#scenes").append(button);
    return {name, button, count};
  });
  const scopeBtn = $("#scope");
  const syncScopeBtn = () => {
    scopeBtn.textContent = showRules ? `仅看交互精选 (${featuredCount})` : `显示底层与结构组件 (+${hiddenCount})`;
    scopeBtn.setAttribute("aria-pressed", String(showRules));
  };
  syncScopeBtn();
  scopeBtn.onclick = () => {
    showRules = !showRules;
    active = "";
    syncScopeBtn();
    renderNav();
    render();
  };
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (isIntersecting) {
        if (!target.firstElementChild) {
          const frame = document.createElement("iframe");
          frame.title = target.dataset.title;
          frame.src = target.dataset.url;
          target.append(frame);
        }
      } else if (target.firstElementChild) {
        target.replaceChildren();
      }
    }
  }, {rootMargin:"320px 0px"});
  function render() {
    const items = pool();
    const query = $("#query").value.trim().toLowerCase();
    const source = $("#source").value;
    const candidates = items.filter(item => {
      const cats = shelves(item).map(id => names.get(id));
      const words = [item.name,item.zhName,item.summary,(item.tier || "production"),...Object.values(item.source),sources[item.source.type],...cats.flatMap(c => [c.id,c.label,c.zhLabel]),...(item.knowledgeRefs?.rules || []),...(item.knowledgeRefs?.motionTerms || [])];
      return (!active || cats.some(c => [c.id,c.group].includes(active))) &&
        (!source || source === item.source.type || source === (item.tier || "production")) && words.join(" ").toLowerCase().includes(query);
    });
    const counts = new Map();
    for (const item of candidates) {
      const name = byScene.get(item.id);
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    for (const { name, button, count } of sceneButtons) {
      count.textContent = name === "全部" ? candidates.length : counts.get(name) || 0;
      button.setAttribute("aria-pressed", String(scene === name));
    }
    const matches = scene === "全部" ? candidates : candidates.filter(item => byScene.get(item.id) === scene);
    $("#count").textContent = showRules
      ? `${groups.length} 个板块 · ${categories.length} 个品类　/　${matches.length} 个组件（含底层与结构组件）`
      : `${matches.length} 个交互精选组件（已隐藏 ${hiddenCount} 个底层与结构组件）`;
    observer.disconnect();
    $("#grid").replaceChildren(...matches.map(item => {
      const card = element("article","","card");
      const stage = element("div","","mini-stage");
      stage.dataset.url = "./"+item.id+"/"+(item.files?.demo || "demo.html")+"?preview=card";
      stage.dataset.title = item.zhName;
      observer.observe(stage);
      const footer = element("footer");
      const expand = element("button","放大体验");
      expand.onclick = () => preview(item);
      footer.append(element("strong",item.zhName),element("small",names.get(item.category).zhLabel),expand);
      card.append(stage,footer);
      return card;
    }));
    if (!matches.length) $("#grid").append(element("p","当前条件下没有组件。"));
    for (const button of document.querySelectorAll("nav button")) button.setAttribute("aria-pressed",button.dataset.id === active);
  }
  function navButton(id,label,style,count) {
    const button = element("button",label,style);
    button.dataset.id = id;
    if (count !== undefined) button.append(element("span",count));
    button.onclick = () => { active = id; render(); };
    $("nav").append(button);
  }
  let all = false;
  function renderNav() {
    const items = pool();
    $("nav").replaceChildren();
    const toggle = element("button",all ? "仅看已有 ("+items.length+")" : "全部 "+categories.length+" 品类");
    toggle.setAttribute("aria-expanded", String(all));
    toggle.onclick = () => { all = !all; active = ""; renderNav(); render(); };
    $("nav").append(toggle);
  navButton("",showRules ? "全部组件" : "全部交互精选","",items.length);
  for (const group of groups) {
    if (!all && !items.some(item => shelves(item).some(id => names.get(id).group === group.id))) continue;
    navButton(group.id,group.zhLabel,"group");
    for (const cat of categories.filter(c => c.group === group.id)) {
      const count = items.filter(item => shelves(item).includes(cat.id)).length;
      if (!all && !count) continue;
      navButton(cat.id,cat.zhLabel,count ? "stocked" : "empty",count);
    }
  }
  }
  renderNav();
  $("#query").oninput = $("#source").onchange = render;
  render();
}
init().catch(error => { $("#count").textContent = "组件清单加载失败，请刷新重试。"; console.error(error); });
