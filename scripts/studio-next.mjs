// Only this local command authorizes a project. No HTTP request can add roots.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import {
  storage,
  lab,
  hash,
  read,
  atomic,
  mount,
  component,
  revision,
  snapshot,
} from "../workbench/next/host.mjs";
const [directory, route = "/", port = "5796", name] = process.argv.slice(2);
if (
  !directory ||
  !/^\/(?!\/)[\w/-]*(?:\?view=[a-zA-Z0-9_-]{1,64})?$/.test(route) ||
  !/^\d{4,5}$/.test(port) ||
  +port > 65535
)
  throw Error("pnpm studio:next <前端目录> /login 5796 项目名称");
const dir = fs.realpathSync(directory),
  app = fs.existsSync(path.join(dir, "src/app/layout.tsx")) ? "src/app" : "app";
// Keep simple paths compatible. A named view needs its own history and URL.
const id =
  "next-" + hash(route.includes("?") ? dir + "\n" + route : dir).slice(0, 16);
const origin = process.env.UI_LAB_ORIGIN || "http://127.0.0.1:5783";
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))
  throw Error("请使用本地工作台");
const p = {
  dir,
  app,
  id,
  node: process.execPath,
  name: name || path.basename(dir),
  route: "http://127.0.0.1:" + port + route,
  pathname: route.split("?")[0],
  origin,
};
p.deps = process.env.UI_LAB_DEP_ROOT || dir;
if (
  p.deps !== dir &&
  read(path.join(dir, "pnpm-lock.yaml")) !==
    read(path.join(p.deps, "pnpm-lock.yaml"))
)
  throw Error("依赖锁文件不一致");
const bin = path.join(p.deps, "node_modules/next/dist/bin/next");
if (!fs.existsSync(bin)) throw Error("请先安装该项目的 Next.js 依赖");
fs.mkdirSync(storage, { recursive: true });
const stateFile = path.join(storage, id + ".state.json");
const prev = fs.existsSync(stateFile) ? JSON.parse(read(stateFile)) : null;
const current = snapshot(p);
if (
  current.effects !== null &&
  (!prev?.applied || prev.applied.hash !== revision(p))
)
  throw Error("已有独立效果文件或项目已修改，请先核对源码");
let prior = prev?.applied;
while (prior?.previous) prior = prior.previous;
const layout =
  current.effects === null ? current.layout : prior.original.layout;
p.revision = prior ? prev.applied.baseHash : revision(p);
if (!layout.match(/^import /m)) throw Error("需要带 import 的根布局");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "ui-lab-next-"));
const copy = (name) =>
  fs.cpSync(path.join(dir, name), path.join(temp, name), {
    recursive: true,
    filter: (f) =>
      !fs.lstatSync(f).isSymbolicLink() &&
      !/^\.env|^\.git|^node_modules$|^\.next$|\.(pem|key)$/.test(
        path.basename(f),
      ),
  });
for (const entry of fs.readdirSync(dir))
  if (
    /^(src|app|components|lib|styles|public|assets|package.json|tsconfig.json|next-env.d.ts|(?:next|postcss|tailwind)\.config\.[\w]+)$/.test(
      entry,
    )
  )
    copy(entry);
fs.symlinkSync(
  path.join(p.deps, "node_modules"),
  path.join(temp, "node_modules"),
  "dir",
);
const sdk = path.join(temp, "public/__ui_lab");
fs.mkdirSync(sdk, { recursive: true });
for (const file of ["index.js", "playback.js", "interaction-registry.js"])
  fs.copyFileSync(path.join(lab, "workbench/sdk", file), path.join(sdk, file));
fs.copyFileSync(
  path.join(lab, "workbench/sdk/inspector.js"),
  path.join(sdk, "inspector.js"),
);
fs.writeFileSync(path.join(sdk, "identity.txt"), id);
fs.writeFileSync(
  path.join(sdk, "bridge.js"),
  `import {inspectStudio} from "./inspector.js";
if(window.parent!==window)inspectStudio("${id}","${origin}");`,
);
fs.writeFileSync(path.join(temp, app, "layout.tsx"), mount(layout));
const body = `${read(path.join(lab, "workbench/next/live-check.ts"))}
    const origin = "${origin}";
    let waiting:MutationObserver|undefined;
    let timer:number|undefined;
    const cancelWait=()=>{waiting?.disconnect();window.clearTimeout(timer)};
    let stop: (() => void) | undefined;
    const onMessage = (e: MessageEvent) => {
      if(e.source!==window.parent||e.origin!==origin||e.data?.studio!=="present")return;
      cancelWait();
      stop?.();stop=undefined;
      try{
        const d = e.data.design;
        if (d && path!==d.route) throw Error("请回到目标页面");
        const designs:Design[]=e.data.designs || (d?[d]:[]);
        if(!designs.every(item=>item.route===path)) throw Error("当前网页已切换，请回到选取的页面");
        const {check,id}=e.data;
        const render=()=>{
          cancelWait();
          try{
            const mount=()=>{stop=present(designs,true)};
            const quality=check?inspectDesign(check,designs,mount):undefined;
            if(quality?.issues.length){
              stop?.();stop=undefined;
              window.parent.postMessage({studio:"rejected",id,quality},origin);return;
            }
            if(!check)mount();
            window.parent.postMessage({studio:"presented",id,quality},origin);
          }catch(error){stop?.();stop=undefined;window.parent.postMessage({studio:"error",message:String(error)},origin)}
        };
        if(check&&!document.querySelector(check.selector)){
          waiting=new MutationObserver(()=>{if(document.querySelector(check.selector))render()});
          waiting.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
          timer=window.setTimeout(render,4500);
        }else render();
      } catch(error) {window.parent.postMessage({studio:"error",message:String(error)},origin)}
    };
    window.addEventListener("message",onMessage);
    if(!document.getElementById("uilab-bridge")){
      const script=document.createElement("script");
      script.type="module";script.id="uilab-bridge";script.src="/__ui_lab/bridge.js";
      document.body.append(script);
    }
    return ()=>{cancelWait();stop?.();window.removeEventListener("message",onMessage)};`;
fs.copyFileSync(
  path.join(lab, "workbench/next/audit.ts"),
  path.join(temp, app, "ui-lab-audit.ts"),
);
fs.writeFileSync(
  path.join(temp, app, "ui-lab-effects.tsx"),
  component(body).replace(
    '"use client";',
    '"use client";\nimport {auditSurface,compareAudit} from "./ui-lab-audit";',
  ),
);
atomic(path.join(storage, id + ".json"), JSON.stringify(p, null, 2));
console.log(origin + "/workbench/studio/?project=" + id);
// Hide the framework dev indicator in the preview only.
const config = path.join(temp, "next.config.ts");
if (fs.existsSync(config)) {
  const src = read(config);
  if (/export default \w+;/.test(src))
    fs.writeFileSync(
      config,
      src.replace(
        /export default (\w+);/,
        "export default { ...$1, devIndicators: false };",
      ),
    );
}
const child = spawn(
  process.execPath,
  [bin, "dev", "--webpack", "--hostname", "127.0.0.1", "--port", port],
  {
    cwd: temp,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  },
);
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => child.kill(sig));
child.on("exit", (code) => {
  fs.rmSync(temp, { recursive: true, force: true });
  process.exitCode = code ?? 0;
});
