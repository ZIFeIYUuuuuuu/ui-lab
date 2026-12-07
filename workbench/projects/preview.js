const id = new URLSearchParams(location.search).get("project");
const frame = document.querySelector("iframe"),
  retry = document.getElementById("retry");
async function start() {
  retry.hidden = true;
  try {
    const response = await fetch("/api/project-library/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error);
    document.title = data.name + " · 只读预览";
    document.getElementById("label").textContent = "只读 · " + data.name;
    frame.src = data.route;
    frame.hidden = false;
  } catch (e) {
    document.querySelector("[role=status]").textContent = e.message;
    retry.hidden = false;
  }
}
retry.onclick = start;
start();
