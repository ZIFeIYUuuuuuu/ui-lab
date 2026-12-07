import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
const id = process.argv[2];
if (!/^[a-f0-9-]{36}$/.test(id)) throw Error("任务编号无效");
const dir = path.join("reports/workbench-motion", id),
  record = path.join(dir, "job.json"),
  job = JSON.parse(fs.readFileSync(record, "utf8"));
if (job.execution !== "existing-codex-chat" || job.status !== "handoff")
  throw Error("此清单未处于待执行状态");
const html = fs.readFileSync(path.join(dir, "answer.html"), "utf8");
if (!/<\/head>/i.test(html) || !/<\/body>/i.test(html))
  throw Error("需要完整 HTML 文件");
const target = path.join("workbench/motion/results", id);
const adapter =
  '<!-- studio integration --><script type="module">import {connectStudio} from "/workbench/sdk/index.js";import appliedCSS from "./workbench.css?inline";connectStudio({project:"motion-' +
  id +
  '",appliedCSS,doc:"/workbench/terms/"});</script><!-- end studio -->';
const diff = spawnSync(
  "diff",
  ["-u", path.join(dir, "before.html"), path.join(dir, "answer.html")],
  { encoding: "utf8" },
);
if (diff.status !== 1) throw Error("需要核查文件差异");
fs.writeFileSync(path.join(dir, "source.diff"), diff.stdout);
fs.closeSync(fs.openSync(path.join(target, "workbench.css"), "a"));
fs.writeFileSync(
  path.join(target, "index.html"),
  html.replace(/<\/head>/i, adapter + "</head>"),
);
job.status = "ready";
fs.writeFileSync(record, JSON.stringify(job, null, 2));
console.log(job.mode, job.id, job.route);
