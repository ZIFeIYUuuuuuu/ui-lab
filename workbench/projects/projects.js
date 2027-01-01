const by = (id) => document.getElementById(id);
const parameters = new URLSearchParams(location.search);
let state,
  selection,
  options,
  last = "",
  working = false,
  statusFlight = false,
  statusFailed = false,
  modalEpoch = 0;
function node(tag, text, cls) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
async function call(endpoint, body) {
  const res = await fetch(
    "/api/project-library/" + endpoint,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw Error("本地服务不可用，请启动 UI Lab 后重试。");
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "读取失败。");
  return data;
}
function error(text, id = "error") {
  by(id).textContent = text;
  by(id).hidden = !text;
}
function recent(rows, id, empty) {
  by(id).replaceChildren();
  if (!rows.length) {
    by(id).append(node("p", empty, "empty"));
    return;
  }
  for (const r of rows) {
    const item = node("button", "", "card");
    item.append(node("strong", r.name), node("small", r.route));
    if (r.readonly || r.id.startsWith("view-"))
      item.append(node("span", "只读预览", "access"));
    else if (/^(next-|portrait$|terms$|signal$|local-)/.test(r.id))
      item.append(
        node(
          "span",
          "原位抽卡 · " + (r.id.startsWith("next-") ? "Next.js" : "网页"),
          "access can-design",
        ),
      );
    if (r.opened)
      item.append(
        node(
          "time",
          new Date(r.opened).toLocaleString("zh-CN", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        ),
      );
    item.onclick = () => open({ id: r.id });
    by(id).append(item);
  }
}
function render(data) {
  state = data;
  const online = state.phase === "online",
    busy = working || state.phase === "connecting";
  by("status").textContent =
    state.message +
    (state.account
      ? " · " + (state.account === "chatgpt" ? "ChatGPT" : state.account)
      : "");
  by("signal").className = online ? "on" : "";
  by("local-link").hidden = online;
  by("status").title = state.cliVersion || "";
  by("toggle").textContent = online ? "断开连接" : "连接 Codex";
  by("toggle").disabled = busy;
  by("refresh").hidden = !online;
  const key = JSON.stringify([
    state.phase,
    state.projects,
    state.history,
    state.existing,
  ]);
  if (key === last) return;
  last = key;
  recent(state.history, "history", "打开过的网页会保存在这里。");
  recent(state.existing, "existing", "");
  by("portrait-demo").hidden = [...state.history, ...state.existing].some(
    (entry) => entry.id === "portrait",
  );
  by("existing-panel").hidden = !state.existing.length;
  const list = by("projects");
  list.replaceChildren();
  if (!online) {
    list.append(
      node(
        "p",
        busy
          ? "正在向本机 Codex 读取项目。"
          : "连接本机 Codex 后可选择项目及网页入口。",
      ),
    );
    return;
  }
  if (!state.projects.length) {
    list.append(
      node("p", "此账户暂时没有项目。在 Codex 添加项目后，点击刷新列表。"),
    );
    return;
  }
  for (const p of state.projects) {
    const row = node("button", "", "row");
    row.append(
      node("strong", p.name),
      node("span", p.roots.join("、") || "未设置本地根目录", "path"),
      node("span", "↗", "arr"),
    );
    row.onclick = () => pick(p);
    list.append(row);
  }
}
async function sync() {
  if (statusFlight) return;
  statusFlight = true;
  try {
    const next = await call("status");
    if (statusFailed) error("");
    statusFailed = false;
    render(next);
  } catch (e) {
    statusFailed = true;
    by("status").textContent = "无法核实本地服务与 Codex 的连接状态";
    by("signal").className = "";
    error(e.message);
    by("toggle").disabled = true;
  } finally {
    statusFlight = false;
  }
}
async function connect() {
  if (working) return;
  working = true;
  by("toggle").disabled = true;
  by("status").textContent = "正在连接本机 Codex…";
  error("");
  try {
    render(await call("connect", {}));
  } catch (e) {
    error(e.message);
  } finally {
    working = false;
    await sync();
  }
}
by("toggle").onclick = async () => {
  if (state?.phase === "online") {
    try {
      render(await call("disconnect", {}));
    } catch (e) {
      error(e.message);
    }
  } else await connect();
};
by("refresh").onclick = connect;
by("portrait-demo").onclick = () => open({ id: "portrait" });
async function pick(p) {
  const epoch = ++modalEpoch;
  selection = p;
  options = null;
  by("project-name").textContent = p.name;
  by("linked-next").replaceChildren();
  by("root").replaceChildren();
  by("page").replaceChildren();
  by("open").disabled = true;
  by("copy").disabled = true;
  by("scope").textContent = "正在核对项目根目录…";
  by("fields").hidden = true;
  by("readonly").hidden = true;
  by("access-mode").hidden = true;
  error("", "problem");
  by("import").showModal();
  try {
    const result = await call("options?id=" + encodeURIComponent(p.id));
    if (epoch !== modalEpoch) return;
    options = result;
    for (const r of options.roots) by("root").add(new Option(r.path, r.path));
    updateRoot();
  } catch (e) {
    if (epoch === modalEpoch) error(e.message, "problem");
  }
}
function updateRoot(reset = true) {
  ++modalEpoch;
  error("", "problem");
  const dir = options.roots.find((r) => r.path === by("root").value);
  by("linked-next").replaceChildren();
  for (const host of options.registeredNext || []) {
    if (
      !dir ||
      (host.source !== dir.path && !host.source.startsWith(dir.path + "/"))
    )
      continue;
    const next = node("button", "打开已登记的 " + host.name + " ↗", "primary");
    next.type = "button";
    next.onclick = () => open({ id: host.id });
    by("linked-next").append(next);
  }
  if (reset === true) by("permission").value = "read";
  by("access-mode").hidden = !(dir?.external && dir.authorized);
  const canWrite =
    dir?.authorized && (!dir.external || by("permission").value === "write");
  by("fields").hidden = !canWrite;
  by("readonly").hidden = !dir || canWrite;
  by("grant-help").hidden = !dir || dir.authorized;
  if (dir && !dir.authorized) {
    const quoted = "'" + dir.path.replaceAll("'", "'\\''") + "'";
    by("grant-command").textContent =
      "UI_LAB_ALLOWED_ROOTS=" +
      quoted +
      " pnpm dev --port " +
      (location.port || "5173") +
      " --strictPort";
  }
  by("read-fields").hidden = true;
  by("allow-read").hidden = false;
  by("read-entry").value = "";
  by("open").textContent = canWrite ? "导入并打开" : "只读打开";
  by("copy").disabled = !dir;
  by("open").disabled = !canWrite;
  by("scope").textContent = !dir
    ? "此项目没有本地根目录。请在 Codex 选择本地目录后刷新。"
    : !dir.authorized
      ? "此目录可授权只读预览。点击下方按钮后读取此目录的 HTML 入口。"
      : "";
  by("page").replaceChildren();
  for (const p of options.choices.filter((p) => p.root === dir?.path))
    by("page").add(new Option(p.name, p.id));
  if (!dir?.external)
    by("page").add(new Option("当前工作台服务上的其他网页", ""));
  by("page").add(new Option("接入独立端口的项目网页", "__native__"));
  by("address").value = "";
  updatePage();
}
function updatePage() {
  const p = options?.choices.find((p) => p.id === by("page").value);
  const native = by("page").value === "__native__" && !by("fields").hidden;
  by("native").hidden = !native;
  by("grant").required = native;
  by("grant").checked = false;
  by("native-entry").required = native;
  by("address").placeholder = native
    ? "http://127.0.0.1:项目端口/"
    : "/archive/index.html";
  by("manual").hidden = !!p;
  by("address").required = !p && !by("fields").hidden;
  by("preview").textContent = p
    ? "预览　" + new URL(p.route, location.href).href
    : "";
}
by("allow-read").onclick = async () => {
  const epoch = ++modalEpoch,
    dir = by("root").value;
  error("", "problem");
  try {
    const data = await call("pages", { codexId: selection.id, directory: dir });
    if (epoch !== modalEpoch || dir !== by("root").value) return;
    by("read-pages").replaceChildren(
      ...data.pages.map((v) => new Option(v, v)),
    );
    if (!data.pages.length)
      by("scope").textContent =
        "该根目录没有顶层 HTML。可填写子目录中已存在的 HTML，或选择已运行的本地服务。";
    by("read-kind").value = "static";
    by("read-entry").value = data.pages[0] || "";
    by("read-fields").hidden = false;
    by("allow-read").hidden = true;
    by("open").disabled = false;
    by("read-entry").focus();
  } catch (e) {
    if (epoch === modalEpoch) error(e.message, "problem");
  }
};
by("read-kind").onchange = () => {
  const running = by("read-kind").value === "running";
  by("read-label").textContent = running
    ? "正在运行的本地预览地址"
    : "相对于所选根目录的 HTML 路径";
  by("read-entry").value = "";
  by("read-entry").placeholder = running
    ? "http://127.0.0.1:5173/"
    : "例如 index.html";
};
by("root").onchange = () => updateRoot();
by("permission").onchange = () => updateRoot(false);
by("page").onchange = updatePage;
by("close").onclick = () => by("import").close();
by("import").onclose = () => {
  modalEpoch++;
};
by("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(by("root").value);
    by("scope").textContent = "已复制根目录";
  } catch {
    by("scope").textContent = by("root").value;
  }
};
async function open(data) {
  const epoch = ++modalEpoch;
  try {
    const p = await call("open", data);
    if (epoch === modalEpoch) location.assign(p.workUrl);
  } catch (e) {
    if (epoch !== modalEpoch) return;
    error(e.message, by("import").open ? "problem" : "error");
    by("open").disabled = false;
  }
}
by("import").querySelector("form").onsubmit = (e) => {
  e.preventDefault();
  by("open").disabled = true;
  error("", "problem");
  open({
    codexId: selection.id,
    directory: by("root").value,
    id: by("page").value,
    address: by("fields").hidden
      ? by("read-entry").value.trim()
      : by("address").value,
    entry: by("fields").hidden
      ? by("read-entry").value.trim()
      : by("native-entry").value.trim(),
    native: !by("fields").hidden && by("page").value === "__native__",
    confirmWrite: by("grant").checked,
    kind: by("read-kind").value,
    readonly: by("fields").hidden,
  });
};
await sync();
if (parameters.get("connect") === "1" && state?.phase !== "online")
  await connect();
setInterval(() => {
  if (!document.hidden) sync();
}, 900);
