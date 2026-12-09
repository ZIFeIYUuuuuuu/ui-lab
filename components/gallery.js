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
async function init() {
  const { groups, categories, items: allItems } = await loadCatalog();
  const featuredCount = allItems.filter(item => item.featured).length;
  const hiddenCount = allItems.length - featuredCount;
  const names = new Map(categories.map(cat => [cat.id,cat]));
  const shelves = item => [item.category,...(item.secondaryCategories || [])];
  let active = "", showRules = false;
  const pool = () => showRules ? allItems : allItems.filter(item => item.featured);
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
    const matches = items.filter(item => {
      const cats = shelves(item).map(id => names.get(id));
      const words = [item.name,item.zhName,item.summary,(item.tier || "production"),...Object.values(item.source),sources[item.source.type],...cats.flatMap(c => [c.id,c.label,c.zhLabel]),...(item.knowledgeRefs?.rules || []),...(item.knowledgeRefs?.motionTerms || [])];
      return (!active || cats.some(c => [c.id,c.group].includes(active))) &&
        (!source || source === item.source.type || source === (item.tier || "production")) && words.join(" ").toLowerCase().includes(query);
    });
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
