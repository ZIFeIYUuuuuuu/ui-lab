import terms from "../terms/index.json";
const $ = (id) => document.getElementById(id);
for (const t of terms) $("term").add(new Option(t.title, t.title));
$("term").value = (
  terms.find(
    (t) => t.title === new URLSearchParams(location.search).get("term"),
  ) || terms.find((t) => t.title.startsWith("共享元素"))
).title;
const ref = () => {
  const term = terms.find(t => t.title === $("term").value);
  $("demo").href = "/" + (term.sample || "workbench/terms/?term=" + encodeURIComponent(term.title) + "#detail");
};
$("term").onchange = ref;
ref();
$("mode").onchange = () => ($("source").hidden = $("mode").value === "复刻");
async function refresh() {
  const rows = await (await fetch("/api/motion/tasks")).json();
  const previous = $("parent").value;
  $("jobs").replaceChildren();
  $("parent").replaceChildren();
  for (const j of rows) {
    const p = document.createElement("p");
    p.textContent =
      j.mode +
      " · " +
      j.intent +
      "　" +
      ({
        ready: "已生成",
        running: "运行中",
        handoff: "等待已有 Codex 对话读取",
        failed: "失败",
        interrupted: "运行中断",
      }[j.status] || j.status) +
      " " +
      (j.error || "");
    if (j.status === "ready") {
      const a = document.createElement("a");
      a.href = j.route;
      a.textContent = "打开页面";
      const studio = document.createElement("a");
      studio.href = "/workbench/?project=motion-" + j.id;
      studio.textContent = "在工作台抽卡";
      p.append(a, " · ", studio);
      $("parent").add(new Option(j.intent, j.id));
    }
    if (j.execution === "existing-codex-chat") {
      const brief = document.createElement("a");
      brief.href = "/reports/workbench-motion/" + j.id + "/request.md";
      brief.textContent = "查看任务清单";
      p.append(" · ", brief);
      $("jobs").append(p);
      continue;
    }
    const events = document.createElement("a");
    events.href = "/reports/workbench-motion/" + j.id + "/events.jsonl";
    events.textContent = "运行输出";
    p.append(" · ", events);
    $("jobs").append(p);
  }
  if (previous) $("parent").value = previous;
}
let mediaURL;
$("file").onchange = () => {
  if (mediaURL) URL.revokeObjectURL(mediaURL);
  $("media").replaceChildren();
  const file = $("file").files[0];
  if (!file) return;
  mediaURL = URL.createObjectURL(file);
  const node = document.createElement(
    file.type.startsWith("video/") ? "video" : "img",
  );
  node.controls = true;
  node.preload = "auto";
  node.src = mediaURL;
  node.style.maxWidth = "100%";
  $("media").append(node);
};
async function referenceFrames() {
  const node = $("media").firstElementChild;
  if (!node) return [];
  const video = node.tagName === "VIDEO";
  if (video && !Number.isFinite(node.duration))
    throw Error("请等候参考视频加载完毕");
  if (!video) await node.decode();
  const w = video ? node.videoWidth : node.naturalWidth,
    h = video ? node.videoHeight : node.naturalHeight;
  const scale = Math.min(1, 960 / Math.max(w, h)),
    canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const frames = [];
  const times = video ? [0, 0.25, 0.5, 0.75, 0.98] : [0];
  for (const fraction of times) {
    if (
      video &&
      Math.abs(node.currentTime - fraction * node.duration) > 0.001
    ) {
      const seek = new Promise((resolve) =>
        node.addEventListener("seeked", resolve, { once: true }),
      );
      node.currentTime = fraction * node.duration;
      await seek;
    }
    canvas.getContext("2d").drawImage(node, 0, 0, canvas.width, canvas.height);
    frames.push(canvas.toDataURL("image/jpeg", 0.75).split(",")[1]);
  }
  return frames;
}
document.querySelector("form").onsubmit = async (e) => {
  e.preventDefault();
  const b = e.submitter;
  b.disabled = true;
  try {
    const r = await fetch(
      b.value === "handoff" ? "/api/motion/handoffs" : "/api/motion/tasks",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frames: await referenceFrames(),
          mode: $("mode").value,
          term: $("term").value,
          intent: $("intent").value,
          parent: $("mode").value === "复刻" ? null : $("parent").value,
        }),
      },
    );
    const data = await r.json();
    $("message").textContent =
      data.error ||
      (b.value === "handoff"
        ? "在 Codex 对话中发送：执行动效清单 " + data.id
        : "Codex 已启动");
    await refresh();
  } catch (e) {
    $("message").textContent = e.message;
  } finally {
    b.disabled = false;
  }
};
refresh();
setInterval(refresh, 4000);
