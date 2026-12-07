const el = (id) => document.getElementById(id);
const pathOf = (prefix, name) => (prefix === "." ? name : prefix + "/" + name);
async function request(endpoint, options) {
  const response = await fetch("/api/local-projects/" + endpoint, options);
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new Error("请使用本地工作台服务打开此页。");
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "接入失败");
  return data;
}
function item(name, click) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.onclick = click;
  return button;
}
async function browse(path) {
  try {
    const data = await request("directories?path=" + encodeURIComponent(path));
    el("directory").value = data.directory;
    el("picker").hidden = false;
    el("crumb").textContent = "当前目录　" + data.directory;
    el("notice").textContent = "";
    const entries = [];
    if (data.parent !== null)
      entries.push(item("↑ 上一级", () => browse(data.parent)));
    for (const name of data.folders)
      entries.push(
        item(name + " /", () => browse(pathOf(data.directory, name))),
      );
    for (const name of data.pages)
      entries.push(
        item(name, () => {
          el("address").value =
            "/" +
            pathOf(data.directory, name)
              .split("/")
              .map(encodeURIComponent)
              .join("/");
          el("picker").hidden = true;
          el("address").focus();
        }),
      );
    el("folders").replaceChildren(...entries);
  } catch (e) {
    el("notice").textContent = e.message;
  }
}
el("browse").onclick = () => browse(el("directory").value.trim() || ".");
document.querySelector("form").onsubmit = async (e) => {
  e.preventDefault();
  const button = e.submitter;
  button.disabled = true;
  el("notice").textContent = "正在核对项目和预览地址…";
  try {
    const p = await request("register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        directory: el("directory").value.trim(),
        address: el("address").value.trim(),
        name: el("name").value.trim(),
      }),
    });
    location.href =
      "/workbench/?project=" + encodeURIComponent(p.id) + "&version=A";
  } catch (error) {
    el("notice").textContent = error.message;
    button.disabled = false;
  }
};
