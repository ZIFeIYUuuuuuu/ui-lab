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
  const url = "./" + item.id + "/" + item.files.demo;
  $("#preview-title").textContent = item.zhName;
  $(".bar a").href = url;
  const iframe = document.createElement("iframe");
  iframe.title = item.zhName;
  iframe.onload = () => iframe.contentWindow.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.defaultPrevented && !iframe.contentDocument.querySelector('[role="dialog"],dialog[open]')) dialog.close();
  });
  iframe.src = url;
  $("#stage").replaceChildren(iframe);
  $("#refs").replaceChildren();
  for (const [label, entries] of [["知识规则",item.knowledgeRefs.rules],["动效词条",item.knowledgeRefs.motionTerms],["源码文件",item.files.files]]) {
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
async function init() {
  const [{groups,categories},registry] = await Promise.all([json("./categories.json"),json("./registry.json")]);
  const items = await Promise.all(registry.items.map(row => json("/" + row.manifest)));
  const names = new Map(categories.map(cat => [cat.id,cat]));
  const shelves = item => [item.category,...(item.secondaryCategories || [])];
  let active = "";
  function render() {
    const query = $("#query").value.trim().toLowerCase();
    const source = $("#source").value;
    const matches = items.filter(item => {
      const cats = shelves(item).map(id => names.get(id));
      const words = [item.name,item.zhName,item.summary,item.tier,...Object.values(item.source),sources[item.source.type],...cats.flatMap(c => [c.id,c.label,c.zhLabel]),...item.knowledgeRefs.rules,...item.knowledgeRefs.motionTerms];
      return (!active || cats.some(c => [c.id,c.group].includes(active))) &&
        (!source || source === item.source.type || source === item.tier) && words.join(" ").toLowerCase().includes(query);
    });
    $("#count").textContent = groups.length+" 个板块 · "+categories.length+" 个品类　/　"+matches.length+" 个组件";
    $("#grid").replaceChildren(...matches.map(item => {
      const card = element("button","","card");
      const cats = shelves(item).map(id => names.get(id).zhLabel);
      card.append(element("small",item.name),element("strong",item.zhName),element("span",item.summary,"summary"),element("small",cats.join(" / ")),element("span",item.tier+" · "+sources[item.source.type]+" · "+item.source.license,"meta"),element("small",item.source.upstreamName),element("small","规则 "+item.knowledgeRefs.rules.length+" · 动效 "+item.knowledgeRefs.motionTerms.length));
      card.onclick = () => preview(item);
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
  navButton("","全部组件","",items.length);
  for (const group of groups) {
    navButton(group.id,group.zhLabel,"group");
    for (const cat of categories.filter(c => c.group === group.id)) {
      const count = items.filter(item => shelves(item).includes(cat.id)).length;
      navButton(cat.id,cat.zhLabel,count ? "stocked" : "empty",count);
    }
  }
  $("#query").oninput = $("#source").onchange = render;
  render();
}
init().catch(error => { $("#count").textContent = "组件清单加载失败，请刷新重试。"; console.error(error); });
