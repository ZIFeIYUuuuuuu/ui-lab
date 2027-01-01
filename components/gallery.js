import { flagshipLibraries, flagshipSource, isLive, orderFlagship } from "./flagship.js";
import { isSignature, sortByCuratedOrder } from "./_shared/curation.js";
import { componentScenes, sceneLabel, sceneLabels } from "./_shared/scenes.js";

const $ = selector => document.querySelector(selector);
const sources = {"open-source":"开源复用", replicated:"旗舰复刻"};
const flagship = document.body.dataset.gallery === "flagship";
const libraries = flagship ? flagshipLibraries : new Map([
  ["", "全部来源库"], ["react-bits", "React Bits"], ["animata", "Animata"], ["replicated", "旗舰复刻"],
  ["fancy-components", "Fancy Components"], ["kokonut-ui", "Kokonut UI"], ["motion-primitives", "Motion Primitives"],
  ["smoothui", "SmoothUI"], ["magic-ui", "Magic UI"], ["cult-ui", "Cult UI"], ["origin-ui", "Origin UI"],
  ["ai-elements", "AI Elements"], ["prompt-kit", "Prompt Kit"], ["eldora-ui", "Eldora UI"],
  ["dinggao-ui", "Dinggao UI"], ["npm", "npm 真包"],
]);
// The studio catalog exposes upstream names but omits runtime.dependencies.
const packageSources = new Set([
  "Radix Dialog + Motion", "Sonner", "React", "Motion", "Radix Dialog", "cmdk",
  "@floating-ui/react", "noUiSlider", "Floating UI", "dnd kit", "TanStack",
  "vaul", "react-resizable-panels", "Floating UI / cmdk",
  "@ncdai/react-wheel-picker", "react-compare-slider", "react-colorful", "react-zoom-pan-pinch",
  "embla-carousel-react", "swiper", "react-confetti-explosion", "hamburger-react",
  "yet-another-react-lightbox", "react-easy-crop", "react-spinners", "boring-avatars",
  "react-curved-text", "spin-wheel", "react-photo-view",
]);
function originOf({source}) {
  return source.upstreamName.split(" · ")[0].replace(/^Vercel AI Elements$/, "AI Elements");
}
function libraryOf(item) {
  if (flagship) return flagshipSource(item);
  if (item.source?.type === "replicated") return "replicated";
  if (item.source.upstreamName.startsWith("Origin UI")) return "origin-ui";
  const name = originOf(item);
  if (item.source.type === "open-source" && (packageSources.has(name) || name.startsWith("@radix-ui/"))) return "npm";
  return name.toLowerCase().replaceAll(" ", "-");
}
const dialog = $("dialog");
window.addEventListener("message", event => {
  if (event.origin !== location.origin || event.data?.type !== "ui-lab-card-stage") return;
  for (const frame of document.querySelectorAll(".mini-stage iframe")) {
    if (event.source !== frame.contentWindow) continue;
    frame.closest(".card").classList.toggle("is-dark-stage", event.data.stage === "dark");
    break;
  }
});
function syncTheme(frame) {
  const theme = document.documentElement.dataset.uiTheme || "light";
  const root = frame.contentDocument?.documentElement;
  if (root) root.dataset.uiTheme = theme;
  frame.contentWindow?.postMessage({ type: "ui-lab-theme", theme }, location.origin);
}
function createFrame(title, url) {
  const frame = document.createElement("iframe");
  frame.title = title;
  frame.addEventListener("load", () => syncTheme(frame));
  frame.src = url;
  return frame;
}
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
const handoff = new URLSearchParams(location.search).get("returnTo");
if (handoff) for (const link of document.querySelectorAll(".page-switch a")) {
  const url=new URL(link.href);
  url.searchParams.set("returnTo",handoff);
  link.href=url.href;
}
let selectedRef;
const destinations=element("select");
destinations.setAttribute("aria-label","目标工作台项目");
function setDestination(){
  const project=destinations.value||'portrait';
  const params=new URLSearchParams({project:/^(portrait|signal|terms|local-[a-f0-9]{16})$/.test(project)?'sheet-'+project:project,showTools:'1',ref:selectedRef});
  $("#use-reference").href="/workbench/studio/?"+params;
}
if(!handoff) {
  destinations.onchange=setDestination;
  $("#use-reference").before(destinations);
  destinations.add(new Option("肖像图册","portrait"));
  json("/api/project-library/status").then(({history,existing})=>{
    for(const p of [...history,...existing]){
      if(p.id!=="portrait"&&!p.id.startsWith("view-")) destinations.add(new Option(p.name,p.id));
    }
    const recent=history.find(p=>p.id.startsWith("next-"));
    if(recent&&!dialog.open)destinations.value=recent.id;
    if(selectedRef)setDestination();
  }).catch(()=>{});
}
const copyButton = $("#copy-id");
let copyTimer;
function preview(item) {
  const { entry, styles, demo = "demo.html", files = [] } = item.files;
  const sourceFiles = [...new Set([entry, styles, demo, ...files].filter(Boolean))];
  const url = "./" + item.id + "/" + demo;
  $("#preview-title").textContent = item.zhName;
  $("#open-demo").href = url;
  selectedRef=item.id;setDestination();
  const channel = new URLSearchParams(location.search).get("returnTo");
  if(channel){
    const link=$("#use-reference");
    link.textContent="带回工作台";
    link.onclick=(e)=>{
      e.preventDefault();
      const ch=new BroadcastChannel(channel);
      link.textContent="正在带回…";
      const timer=setTimeout(()=>{ch.close();link.textContent="工作台未响应，请重试"},2500);
      ch.onmessage=({data})=>{
        if(data?.received!==item.id)return;
        clearTimeout(timer);ch.close();link.textContent="已带回工作台";
      };
      ch.postMessage({id:item.id});
    };
  }
  clearTimeout(copyTimer);
  copyButton.textContent = "复制 ID";
  const fallback = $("#copy-fallback");
  fallback.hidden = true;
  copyButton.onclick = async function copyId() {
    try {
      await navigator.clipboard.writeText(item.id);
      if (copyButton.onclick !== copyId) return;
      fallback.hidden = true;
      copyButton.textContent = "已复制";
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { copyButton.textContent = "复制 ID"; }, 1600);
    } catch {
      if (copyButton.onclick !== copyId) return;
      fallback.replaceChildren("请手动复制 ", element("code", item.id));
      fallback.hidden = false;
    }
  };
  const iframe = createFrame(item.zhName, url + "?embed=1");
  iframe.onload = () => iframe.contentWindow.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.defaultPrevented && !iframe.contentDocument.querySelector('[role="dialog"],dialog[open]')) dialog.close();
  });
  $("#stage").replaceChildren(iframe);
  const source = element("p", [item.name, item.source.upstreamName, item.source.license].filter(Boolean).join(" · "));
  if (/^https?:\/\//i.test(item.source.upstreamUrl)) {
    const link = element("a", "上游来源 ↗");
    link.href = item.source.upstreamUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    source.append(" · ", link);
  }
  $("#refs").replaceChildren(element("p",item.summary), source);
  for (const [label, entries] of [["知识规则",(item.knowledgeRefs?.rules || [])],["动效词条",(item.knowledgeRefs?.motionTerms || [])],["源码文件",sourceFiles]]) {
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
  event.currentTarget.textContent = dark ? "展厅浅色" : "展厅深色";
  document.querySelectorAll("iframe").forEach(syncTheme);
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

async function init() {
  const params = new URLSearchParams(location.search);
  const search = $("#query");
  search.value = params.get("q") || "";
  const { groups, categories, items: allItems } = await loadCatalog();
  const featured = allItems.filter(item => flagship ? item.source?.type === "replicated" : item.featured && Object.hasOwn(sources, item.source?.type));
  const pools = { signature: featured.filter(item => isSignature(item.id)), featured };
  const names = new Map(categories.map(cat => [cat.id,cat]));
  const shelves = item => [item.category,...(item.secondaryCategories || [])];
  const shelfIds = new Map(allItems.map(item => [
    item.id, new Set(shelves(item).flatMap(id => [id, names.get(id).group])),
  ]));
  let active = params.get("cat") || "";
  const requestedLib = (params.get("lib") || "").trim().toLowerCase();
  let lib = [...libraries].find(([id, label]) => id === requestedLib || label.toLowerCase() === requestedLib)?.[0] ?? "";
  const libraryButtons = Array.from(libraries, ([id, label]) => {
    const button = element("button", label);
    button.dataset.lib = id;
    const count = element("span", "");
    button.append(count);
    button.onclick = () => {
      lib = id;
      if (id === "replicated") tier = "featured";
      render();
    };
    $("#libraries").append(button);
    return {id, button, count};
  });
  const requested = params.get("tier");
  let tier = !flagship && requested === "signature" ? "signature" : "featured";
  const scenes = ["全部", ...sceneLabels];
  let scene = sceneLabel(params.get("scene")) ?? "全部";
  function syncFilters() {
    const url = new URL(location.href);
    const filters = {
      scene: scene === "全部" ? "" : scene,
      cat: active,
      lib,
      q: search.value,
      source: "",
      all: "",
      tier: tier === "featured" ? "" : tier,
    };
    for (const [key, value] of Object.entries(filters)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(history.state, "", url);
  }
  const scenesById = new Map(allItems.map(item => [item.id, componentScenes(item)]));
  const sceneButtons = scenes.map(name => {
    const button = element("button", name);
    const count = element("span", "");
    button.append(count);
    button.onclick = () => { scene = name; render(); };
    $("#scenes").append(button);
    return {name, button, count};
  });
  $("#libraries").setAttribute("aria-label", "来源库筛选");
  const broaden = $("#broaden");
  function selectTier(value) {
    tier = value;
    render();
  }
  broaden.onclick = () => selectTier("featured");
  // A broader search can push a live card below the viewport without scrolling.
  // Keep those frames alive through filtering, then resume recycling on scroll.
  const retainedStages = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!target.isConnected || retainedStages.has(target)) continue;
      if (isIntersecting) {
        if (!target.firstElementChild) {
          target.append(createFrame(target.dataset.title, target.dataset.url));
        }
      } else if (target.firstElementChild) {
        target.replaceChildren();
      }
    }
  }, {rootMargin:"320px 0px"});
  window.addEventListener("scroll", () => {
    for (const stage of retainedStages) {
      observer.unobserve(stage);
      observer.observe(stage);
    }
    retainedStages.clear();
  }, {passive:true});
  let showEmpty = false;
  const toggle = element("button", "");
  toggle.onclick = () => { showEmpty = !showEmpty; render(); };
  if (!flagship) $("nav").append(toggle);
  const navButtons = new Map();
  function navButton(id, label, style) {
    const button = element("button", "", style);
    button.append(element("span", label, "label"));
    button.dataset.id = id;
    const count = element("span", "");
    button.append(count);
    button.onclick = () => { active = id; render(); };
    $("nav").append(button);
    navButtons.set(id, { button, count });
  }
  navButton("", "全部品类");
  for (const group of groups) {
    navButton(group.id, group.zhLabel, "group");
    for (const cat of categories.filter(c => c.group === group.id)) {
      navButton(cat.id, cat.zhLabel, "stocked");
    }
  }
  if (!navButtons.has(active)) active = "";
  function renderNav(items) {
    const counts = new Map([["", items.length]]);
    for (const item of items) {
      for (const id of shelfIds.get(item.id)) counts.set(id, (counts.get(id) || 0) + 1);
    }
    toggle.textContent = showEmpty ? "仅看有结果的品类" : "全部 " + categories.length + " 品类";
    toggle.setAttribute("aria-expanded", String(showEmpty));
    for (const [id, { button, count }] of navButtons) {
      const total = counts.get(id) || 0;
      count.textContent = total;
      button.hidden = !showEmpty && !total && id !== "" && (flagship || id !== active);
      button.disabled = !total && id !== "" && (flagship || id !== active);
      button.setAttribute("aria-pressed", String(id === active));
    }
  }
  const cards = new Map();
  const empty = element("p", "");
  function renderGrid(matches) {
    const grid = $("#grid");
    const remaining = new Set(matches);
    for (const [item, card] of cards) {
      const stage = card.querySelector(".mini-stage");
      if (remaining.has(item)) {
        if (stage.firstElementChild) retainedStages.add(stage);
        continue;
      }
      retainedStages.delete(stage);
      observer.unobserve(stage);
      card.remove();
      cards.delete(item);
    }
    if (!matches.length) {
      const context = scene === "全部" ? "所有场景" : "「" + scene + "」场景";
      empty.textContent = context + "中没有符合当前条件的组件，请调整搜索词或筛选条件。";
      grid.replaceChildren(empty);
      return;
    }
    empty.remove();
    // Filtering keeps curated order. Insert new cards without detaching live iframes.
    let next = grid.firstElementChild;
    for (const item of matches) {
      if (cards.has(item)) {
        next = next.nextElementSibling;
        continue;
      }
      const card = element("article","","card");
      const stage = element("div","","mini-stage");
      stage.dataset.url = "./"+item.id+"/"+(item.files?.demo || "demo.html")+"?preview=card";
      stage.dataset.title = item.zhName;
      const row = element("div", "", "card-heading");
      const title = element("strong", item.zhName);
      title.title = item.zhName;
      const meta = element("small", "· " + originOf(item));
      meta.title = [item.source.upstreamName, sources[item.source.type]].filter(Boolean).join(" · ");
      const expand = element("button", "↗");
      expand.setAttribute("aria-label", "放大体验与详情");
      expand.title = "放大体验与详情";
      expand.onclick = () => preview(item);
      row.append(title, meta, expand);
      card.append(row, stage);
      cards.set(item, card);
      grid.insertBefore(card, next);
      observer.observe(stage);
    }
  }
  let searchTimer;
  function render() {
    clearTimeout(searchTimer);
    syncFilters();
    const query = search.value.trim().toLowerCase();
    const matchesSearch = item => {
      if (!query) return true;
      const cats = shelves(item).map(id => names.get(id));
      const words = [item.id,item.name,item.zhName,item.summary,(item.tier || "production"),...Object.values(item.source),sources[item.source.type],...cats.flatMap(c => [c.id,c.label,c.zhLabel]),...(item.knowledgeRefs?.rules || []),...(item.knowledgeRefs?.motionTerms || [])];
      return words.join(" ").toLowerCase().includes(query);
    };
    const inLibrary = item => flagship
      ? (lib ? lib === "all" || flagshipSource(item) === lib : isLive(item))
      : !lib || libraryOf(item) === lib;
    const pool = pools[tier].filter(matchesSearch);
    const filtered = pool.filter(inLibrary);
    // Count each filter against the other filters, leaving its own options available.
    const inScene = item => scene === "全部" || scenesById.get(item.id).includes(scene);
    const eligible = pool.filter(item => inScene(item) && (!active || shelfIds.get(item.id).has(active)));
    const totals = new Map();
    for (const item of eligible) {
      const id = libraryOf(item);
      totals.set(id, (totals.get(id) || 0) + 1);
    }
    totals.set("", flagship ? eligible.filter(isLive).length : eligible.length);
    if (flagship) totals.set("all", eligible.length);
    for (const {id, button, count} of libraryButtons) {
      const total = id === "replicated" && tier === "signature" && lib !== id
        ? featured.filter(item => libraryOf(item) === id && matchesSearch(item) && inScene(item) && (!active || shelfIds.get(item.id).has(active))).length
        : totals.get(id) || 0;
      count.textContent = total;
      button.hidden = !!id && !total && (flagship || id !== lib);
      button.setAttribute("aria-pressed", String(id === lib));
    }
    renderNav(filtered.filter(inScene));
    const candidates = active ? filtered.filter(item => shelfIds.get(item.id).has(active)) : filtered;
    const counts = new Map();
    for (const item of candidates) {
      for (const name of scenesById.get(item.id)) {
        counts.set(name, (counts.get(name) || 0) + 1);
      }
    }
    for (const { name, button, count } of sceneButtons) {
      const total = name === "全部" ? candidates.length : counts.get(name) || 0;
      count.textContent = total;
      button.hidden = !total && name !== "全部" && (flagship || name !== scene);
      button.setAttribute("aria-pressed", String(scene === name));
    }
    const curated = sortByCuratedOrder(candidates.filter(inScene));
    const matches = flagship ? orderFlagship(curated) : curated;
    const extra = tier === "signature" && query && !matches.length
      ? featured.filter(item => inLibrary(item) && inScene(item) && (!active || shelfIds.get(item.id).has(active)) && matchesSearch(item)).length
      : 0;
    broaden.hidden = !extra;
    broaden.textContent = extra ? `在全部组件中查看 ${extra} 个结果` : "";
    $("#count").textContent = `${matches.length} 个组件`;
    renderGrid(matches);
  }
  search.oninput = search.oncompositionend = event => {
    clearTimeout(searchTimer);
    if (event.isComposing) return;
    syncFilters();
    searchTimer = setTimeout(render, 120);
  };
  render();
}
init().catch(error => { $("#count").textContent = "组件清单加载失败，请刷新重试。"; console.error(error); });
