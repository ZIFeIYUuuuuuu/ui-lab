import fs from "node:fs";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";

const workspace = fs.realpathSync(process.cwd());
const records = path.join(workspace, "workbench/.local/writable-hosts.json");
const allowedRoots = (process.env.UI_LAB_ALLOWED_ROOTS || "")
  .split(path.delimiter)
  .filter(Boolean)
  .map((p) => {
    if (!path.isAbsolute(p))
      throw Error("UI_LAB_ALLOWED_ROOTS 必须列出明确的绝对路径。");
    return fs.realpathSync(p);
  });
function inside(dir, file) {
  return file === dir || file.startsWith(dir + path.sep);
}
export function writableRoot(root) {
  try {
    const dir = fs.realpathSync(root);
    return inside(workspace, dir) || allowedRoots.includes(dir);
  } catch {
    return false;
  }
}
function safeLocal(url) {
  return (
    ["http:", "https:"].includes(url.protocol) &&
    ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) &&
    !url.username &&
    !url.password
  );
}
function all() {
  return fs.existsSync(records)
    ? JSON.parse(fs.readFileSync(records, "utf8"))
    : [];
}
function details(r, verify = true) {
  if (!writableRoot(r.root) || fs.realpathSync(r.root) !== r.root)
    throw Error("未授权此项目根目录。");
  const source = fs.realpathSync(path.resolve(r.root, r.entry));
  if (
    !inside(r.root, source) ||
    !fs.statSync(source).isFile() ||
    !/\.html?$/i.test(source)
  )
    throw Error("所选 HTML 超出了已授权项目。");
  const id =
    "native-" + createHash("sha256").update(source).digest("hex").slice(0, 16);
  const assets = path.join(path.dirname(source), "ui-lab-" + id.slice(7)),
    file = path.join(assets, "theme.css");
  if (
    verify &&
    (fs.realpathSync(file) !== file || fs.realpathSync(assets) !== assets)
  )
    throw Error("接入目录或主题文件发生重定向。");
  return {
    id,
    name: r.name,
    route: r.address,
    doc: "/workbench/sdk/README.md",
    source,
    file,
    area: "body",
    caption: "body",
    directory: r.root,
    assets,
  };
}
export function writableHosts() {
  return all().flatMap((record) => {
    try {
      return [details(record)];
    } catch {
      return [];
    }
  });
}
async function fetchLocal(url, options) {
  const response = await fetch(url, {
    ...options,
    redirect: "manual",
    signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) throw Error("本地预览服务没有返回此资源。");
  return response;
}
export async function grantWritable({
  directory,
  entry,
  address,
  name,
  confirmed,
  origin,
}) {
  if (confirmed !== true || !writableRoot(directory))
    throw Error("此根目录尚未获准写入或尚未确认所选入口。");
  const url = new URL(address);
  if (!safeLocal(url) || url.origin === origin)
    throw Error("请填写项目自身运行的本机预览地址与端口。");
  if (
    !entry ||
    path.isAbsolute(entry) ||
    entry.split(/[\\/]/).some((s) => s.startsWith("."))
  )
    throw Error("请输入所选根目录内的 HTML 相对路径。");
  const record = {
    root: fs.realpathSync(directory),
    entry,
    address: url.href,
    name,
    origin,
  };
  const p = details(record, false),
    existing = all().find((r) => {
      try {
        return details(r).id === p.id;
      } catch {
        return false;
      }
    });
  if (existing) {
    if (existing.address !== url.href || existing.origin !== origin)
      throw Error("此 HTML 已通过其他端口接入，请沿用原预览地址与工作台端口。");
    return details(existing);
  }
  const original = fs.readFileSync(p.source, "utf8");
  if (!/<\/head>/i.test(original) || !/<\/body>/i.test(original))
    throw Error("此入口缺少完整 HTML 结构。");
  if (
    /data-studio-project|studio integration|connectStudio\s*\(|src=["'][^"']*\/studio\.js/i.test(
      original,
    )
  )
    throw Error("所选网页已有自定义 SDK，请沿用此前的项目入口。");
  const response = await fetchLocal(url, { method: "HEAD" });
  if (!response.headers.get("content-type")?.includes("text/html"))
    throw Error("此地址没有返回 HTML。");
  fs.mkdirSync(p.assets, { recursive: false });
  const token = randomBytes(20).toString("hex"),
    leaf = path.basename(p.assets);
  const proof = path.join(p.assets, "verify-" + token + ".txt");
  const cleanup = [];
  try {
    fs.writeFileSync(proof, token, { flag: "wx" });
    cleanup.push(proof);
    const proofURL = new URL("./" + leaf + "/" + path.basename(proof), url);
    const content = await (await fetchLocal(proofURL)).text();
    if (content !== token)
      throw Error(
        "此预览没有从所选源码位置提供网页资源。请核对 HTML 路径与开发服务。",
      );
    fs.unlinkSync(proof);
    cleanup.pop();
    const base = new URL("/api/project-host-version", origin).href;
    const loader =
      "const q=new URLSearchParams(location.search);\n" +
      'if(q.get("studioProject")===' +
      JSON.stringify(p.id) +
      '&&q.has("studioVersion")){\n' +
      '  import("./index.js").then(({connectStudio})=>connectStudio({project:' +
      JSON.stringify(p.id) +
      ",parentOrigin:" +
      JSON.stringify(origin) +
      ',doc:"/workbench/sdk/README.md",loadVersion:async version=>{\n' +
      "    const url=new URL(" +
      JSON.stringify(base) +
      ');url.searchParams.set("project",' +
      JSON.stringify(p.id) +
      ');url.searchParams.set("version",version);\n' +
      '    const response=await fetch(url,{cache:"no-store"});if(!response.ok)throw Error("工作台未提供该版本。");\n' +
      '    const record=await response.json();document.querySelector("link[data-ui-lab-theme]").disabled=true;return record;\n' +
      "  }}));\n}\n";
    const contents = {
      "theme.css": "/* " + p.id + " */\n",
      "index.js": fs.readFileSync("workbench/sdk/index.js"),
      "playback.js": fs.readFileSync("workbench/sdk/playback.js"),
      "bridge.js": loader,
    };
    for (const [file, bytes] of Object.entries(contents)) {
      const dest = path.join(p.assets, file);
      fs.writeFileSync(dest, bytes, { flag: "wx" });
      cleanup.push(dest);
    }
    const changed = original
      .replace(
        /<\/head>/i,
        '<link rel="stylesheet" data-ui-lab-theme href="./' +
          leaf +
          '/theme.css">\n</head>',
      )
      .replace(
        /<\/body>/i,
        '<script type="module" data-studio-project="' +
          p.id +
          '" src="./' +
          leaf +
          '/bridge.js"></script>\n</body>',
      );
    const oldStat = fs.statSync(p.source),
      tmp = p.source + ".ui-lab-" + token;
    fs.writeFileSync(tmp, changed, { mode: oldStat.mode, flag: "wx" });
    cleanup.push(tmp);
    if (fs.readFileSync(p.source, "utf8") !== original)
      throw Error("接入期间网页已被修改，请重试。");
    const stateFile = records + "." + token;
    fs.writeFileSync(stateFile, JSON.stringify([...all(), record], null, 2), {
      flag: "wx",
    });
    cleanup.push(stateFile);
    fs.renameSync(tmp, p.source);
    try {
      fs.renameSync(stateFile, records);
    } catch (e) {
      if (fs.readFileSync(p.source, "utf8") === changed)
        fs.writeFileSync(p.source, original);
      throw e;
    }
    return p;
  } catch (e) {
    for (const file of cleanup)
      try {
        fs.unlinkSync(file);
      } catch {}
    try {
      fs.rmdirSync(p.assets);
    } catch {}
    throw e;
  }
}
export function versionEndpoint(req, res) {
  try {
    if (
      req.method !== "GET" ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host || "")
    )
      throw Error();
    const q = new URL(req.url, "http://localhost").searchParams;
    const p = writableHosts().find((p) => p.id === q.get("project"));
    if (!p || req.headers.origin !== new URL(p.route).origin) throw Error();
    const s = JSON.parse(
      fs.readFileSync(
        path.join(workspace, "workbench/.local", p.id + ".json"),
        "utf8",
      ),
    );
    const v = s.versions.find((v) => v.id === q.get("version"));
    if (!v) throw Error();
    res.setHeader("Access-Control-Allow-Origin", new URL(p.route).origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ id: v.id, css: v.css }));
  } catch {
    res.statusCode = 404;
    res.end();
  }
}
