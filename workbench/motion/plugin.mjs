import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { cliEnvironment, cliError } from "../server/network.mjs";
const root = process.cwd(),
  resultDir = path.join(root, "workbench/motion/results"),
  evidence = path.join(root, "reports/workbench-motion");
const index = JSON.parse(
  fs.readFileSync(path.join(root, "workbench/terms/index.json"), "utf8"),
);
const jobs = new Map();
const modes = ["复刻", "优化", "补动效"];
function localHtml(key) {
  return /^[a-f0-9-]{36}$/.test(key)
    ? path.join(resultDir, key, "index.html")
    : null;
}
function task({ mode, intent, term, parent, frames = [] }, handoff = false) {
  const data = index.find((t) => t.title === term);
  if (
    !data ||
    !modes.includes(mode) ||
    typeof intent !== "string" ||
    !intent.trim() ||
    intent.length > 3000
  )
    throw Error("请填写有效的任务、词条与说明");
  if (
    !Array.isArray(frames) ||
    frames.length > 5 ||
    frames.some(
      (f) =>
        typeof f !== "string" || f.length > 750000 || !f.startsWith("/9j/"),
    )
  )
    throw Error("参考帧格式无效");
  const baseline = parent && localHtml(parent);
  if (mode !== "复刻" && (!baseline || !fs.existsSync(baseline)))
    throw Error("请先选择要修改的本地结果");
  const id = randomUUID(),
    dir = path.join(resultDir, id),
    logs = path.join(evidence, id);
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(logs, { recursive: true });
  const before = baseline
    ? fs
        .readFileSync(baseline, "utf8")
        .replace(/<!-- studio integration -->[\s\S]*?<!-- end studio -->/g, "")
    : "";
  const images = frames.map((frame, i) => {
    const name = path.join(logs, "reference-" + i + ".jpg");
    fs.writeFileSync(name, Buffer.from(frame, "base64"));
    return name;
  });
  const prompt = [
    images.length ? "参考附件按时间先后排列；只落实能观察到的变化。" : "",
    handoff
      ? "按项目 workbench-motion Skill 读取素材，把独立可运行的网页写到本任务目录 answer.html，并执行登记与浏览器复核。"
      : "为中文用户编写独立可运行的 HTML 网页。只返回完整 HTML 文件，不要代码围栏、解释或调用工具。使用原生 CSS、JS；图片可用 /grace-hopper.jpg。",
    fs.readFileSync(
      path.join(root, ".agents/skills/workbench-motion/SKILL.md"),
      "utf8",
    ),
    mode,
    intent,
    "对应词条 " + term,
    "参考案例 " + data.case + "：" + data.explain,
    data.scene,
    "参考源码：",
    fs.readFileSync(path.join(root, data.code), "utf8"),
    "当前页面：",
    before,
  ].join("\n");
  const info = {
    id,
    mode,
    intent,
    term,
    parent: parent || null,
    case: data.case,
    route: "/workbench/motion/results/" + id + "/index.html",
    status: handoff ? "handoff" : "running",
    execution: handoff ? "existing-codex-chat" : "codex-exec",
  };
  const save = () =>
    fs.writeFileSync(
      path.join(logs, "job.json"),
      JSON.stringify(info, null, 2),
    );
  save();
  fs.writeFileSync(path.join(logs, "request.md"), prompt);
  if (handoff) {
    fs.writeFileSync(path.join(logs, "before.html"), before);
    return info;
  }
  jobs.set(id, info);
  const answer = path.join(logs, "answer.txt");
  const runner = spawn(
    "codex",
    [
      "exec",
      "--skip-git-repo-check",
      "--ephemeral",
      "-s",
      "read-only",
      "--json",
      ...images.flatMap((file) => ["-i", file]),
      "-o",
      answer,
      "-",
    ],
    { env: cliEnvironment(), cwd: dir, stdio: ["pipe", "pipe", "pipe"] },
  );
  const log = fs.createWriteStream(path.join(logs, "events.jsonl"));
  runner.stdout.pipe(log);
  runner.stderr.pipe(fs.createWriteStream(path.join(logs, "stderr.txt")));
  runner.stdin.on("error", () => {});
  runner.stdin.end(prompt);
  runner.on("error", (e) => {
    info.status = "failed";
    info.error = cliError(e);
    save();
  });
  runner.on("close", (code) => {
    try {
      if (code !== 0) {
        const events = fs
          .readFileSync(path.join(logs, "events.jsonl"), "utf8")
          .trim()
          .split("\n")
          .flatMap((line) => {
            try {
              return [JSON.parse(line)];
            } catch {
              return [];
            }
          });
        const reason = events.findLast((e) => e.type === "turn.failed")?.error
          ?.message;
        throw Error(reason || "Codex 退出码 " + code);
      }
      const html = fs
        .readFileSync(answer, "utf8")
        .trim()
        .replace(/^\x60\x60\x60(?:html)?\s*/i, "")
        .replace(/\s*\x60\x60\x60$/, "");
      if (!/<html[\s>]/i.test(html)) throw Error("Codex 未返回完整 HTML");
      const adapter =
        '<!-- studio integration --><script type="module">import {connectStudio} from "/workbench/sdk/index.js";import appliedCSS from "./workbench.css?inline";connectStudio({project:"motion-' +
        id +
        '",appliedCSS,doc:"/workbench/terms/"});</script><!-- end studio -->';
      fs.writeFileSync(path.join(dir, "workbench.css"), "");
      fs.writeFileSync(
        path.join(dir, "index.html"),
        html.replace(/<\/head>/i, adapter + "</head>"),
      );
      fs.writeFileSync(path.join(logs, "before.html"), before);
      info.status = "ready";
    } catch (e) {
      info.status = "failed";
      info.error = e.message;
    }
    save();
  });
  return info;
}
function records() {
  if (!fs.existsSync(evidence)) return [];
  return fs
    .readdirSync(evidence)
    .filter(
      (x) => localHtml(x) && fs.existsSync(path.join(evidence, x, "job.json")),
    )
    .map((x) => {
      const j = JSON.parse(fs.readFileSync(path.join(evidence, x, "job.json")));
      if (j.status === "running" && !jobs.has(x)) j.status = "interrupted";
      return j;
    });
}
export default function motion() {
  return {
    name: "workbench-motion",
    configureServer(server) {
      server.middlewares.use("/api/motion", async (req, res) => {
        res.setHeader("Content-Type", "application/json;charset=utf-8");
        try {
          const route = req.url.split("?")[0];
          if (req.method === "GET") {
            const rows = records();
            return res.end(
              JSON.stringify(
                route === "/pages"
                  ? rows
                      .filter((j) => j.status === "ready")
                      .map((j) => ({
                        id: "motion-" + j.id,
                        name: j.intent.slice(0, 30),
                        route: j.route,
                        doc: "/workbench/terms/",
                      }))
                  : rows,
              ),
            );
          }
          if (
            req.method !== "POST" ||
            !["/tasks", "/handoffs"].includes(route) ||
            req.headers.origin !==
              new URL("http://" + req.headers.host).origin ||
            !["127.0.0.1", "localhost", "[::1]"].includes(
              new URL(req.headers.origin).hostname,
            )
          )
            throw Error("仅支持本机工作台发起");
          let body = "";
          for await (const chunk of req) {
            body += chunk;
            if (body.length > 3900000) throw Error("任务过长");
          }
          res.end(
            JSON.stringify(task(JSON.parse(body), route === "/handoffs")),
          );
        } catch (e) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: e.message }));
        }
      });
    },
  };
}
