import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createHash, randomBytes } from "node:crypto";

const catalog = path.resolve("workbench/.local/readonly-projects.json");
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".mjs": "application/javascript",
  ".css": "text/css",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wasm": "application/wasm",
  ".glb": "model/gltf-binary",
};
function catalogRead() {
  return fs.existsSync(catalog)
    ? JSON.parse(fs.readFileSync(catalog, "utf8"))
    : [];
}
function assertInside(root, file) {
  const relative = path.relative(root, file);
  if (
    relative === ".." ||
    relative.startsWith(".." + path.sep) ||
    path.isAbsolute(relative)
  )
    throw Error("入口超出所选根目录。");
}
function checkedEntry(root, entry) {
  if (
    typeof entry !== "string" ||
    !entry ||
    path.isAbsolute(entry) ||
    entry.split(/[\\/]/).some((s) => s.startsWith("."))
  )
    throw Error("请输入该根目录内的相对 HTML 路径。");
  const file = fs.realpathSync(path.resolve(root, entry));
  assertInside(root, file);
  if (!/\.html?$/i.test(file) || !fs.statSync(file).isFile())
    throw Error("请选择实际的 HTML 文件。");
  return file;
}
function loopback(url) {
  if (
    !["http:", "https:"].includes(url.protocol) ||
    !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) ||
    url.username ||
    url.password
  )
    throw Error("仅支持本机回环地址的预览。");
}
async function verifyAddress(address) {
  const url = new URL(address);
  loopback(url);
  let response;
  try {
    response = await fetch(url, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(4500),
    });
  } catch {
    throw Error("未能连接此预览。请按项目原有方式启动本地服务再试。");
  }
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("text/html")
  )
    throw Error("此地址尚未返回 HTML 页面，请核对预览端口与路由。");
  return url.href;
}
export function localPages(rootPath) {
  const root = fs.realpathSync(rootPath);
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter(
      (x) => x.isFile() && /\.html?$/i.test(x.name) && !x.name.startsWith("."),
    )
    .map((x) => x.name)
    .sort();
}
export function readonlyHosts() {
  const live = new Map();
  function entries() {
    return catalogRead().map(({ id, name, entry, address }) => ({
      id,
      name,
      route: address || entry,
      readonly: true,
    }));
  }
  async function register({ project, dir, entry, address, kind }) {
    if (!project.roots.includes(dir))
      throw Error("此根目录不属于所选 Codex 项目。");
    const root = fs.realpathSync(dir);
    if (kind === "running") {
      address = await verifyAddress(address);
      entry = null;
    } else {
      entry = path.relative(root, checkedEntry(root, entry));
      address = null;
    }
    const id =
      "view-" +
      createHash("sha256")
        .update(JSON.stringify([project.id, root, entry, address]))
        .digest("hex")
        .slice(0, 20);
    const records = catalogRead();
    if (!records.some((r) => r.id === id)) {
      const record = {
        id,
        codexId: project.id,
        root,
        entry,
        address,
        name:
          project.name +
          " · " +
          (entry ? path.basename(entry) : new URL(address).pathname),
      };
      fs.mkdirSync(path.dirname(catalog), { recursive: true });
      const temp = catalog + "." + randomBytes(6).toString("hex");
      fs.writeFileSync(temp, JSON.stringify([...records, record], null, 2), {
        flag: "wx",
      });
      fs.renameSync(temp, catalog);
    }
    return entries().find((r) => r.id === id);
  }
  async function launch(id, origin) {
    const r = catalogRead().find((x) => x.id === id);
    if (!r) throw Error("未找到已授权的只读项目。");
    if (r.address)
      return {
        name: r.name,
        root: r.root,
        route: await verifyAddress(r.address),
        entry: null,
        mode: "已有本地服务",
      };
    const root = fs.realpathSync(r.root);
    if (root !== r.root) throw Error("根目录已变更，请重新导入。");
    const file = checkedEntry(root, r.entry),
      serveDir = path.dirname(file);
    const key = id + "|" + origin;
    if (!live.has(key)) {
      const token = randomBytes(24).toString("hex"),
        cookie = "uilab_read_" + id.slice(5) + "_" + token.slice(0, 5);
      const server = http.createServer((req, res) => {
        try {
          const host = req.headers.host;
          if (
            host !== "127.0.0.1:" + server.address().port ||
            !["GET", "HEAD"].includes(req.method)
          )
            throw Error();
          const url = new URL(req.url, "http://" + host),
            authorized = url.searchParams.get("access") === token;
          if (
            !authorized &&
            !(req.headers.cookie || "")
              .split(/;\s*/)
              .includes(cookie + "=" + token)
          )
            throw Error();
          if (authorized)
            res.setHeader(
              "Set-Cookie",
              cookie + "=" + token + "; HttpOnly; SameSite=Strict; Path=/",
            );
          const segments = decodeURIComponent(url.pathname)
            .split("/")
            .filter(Boolean);
          if (
            !segments.length ||
            segments.some((p) => p.startsWith(".") || p.includes("\\"))
          )
            throw Error();
          const target = fs.realpathSync(path.resolve(serveDir, ...segments));
          assertInside(serveDir, target);
          const type = contentTypes[path.extname(target).toLowerCase()];
          if (
            !type ||
            !fs.statSync(target).isFile() ||
            (type.startsWith("text/html") && target !== file)
          )
            throw Error();
          res.setHeader("Content-Type", type);
          res.setHeader("Cache-Control", "no-store");
          res.setHeader("X-Content-Type-Options", "nosniff");
          res.setHeader("Referrer-Policy", "no-referrer");
          res.setHeader("Content-Security-Policy", "frame-ancestors " + origin);
          if (req.method === "HEAD") res.end();
          else
            fs.createReadStream(target)
              .on("error", () => res.destroy())
              .pipe(res);
        } catch {
          res.statusCode = 404;
          res.end();
        }
      });
      const ready = new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", () =>
          resolve(
            "http://127.0.0.1:" +
              server.address().port +
              "/" +
              encodeURIComponent(path.basename(file)) +
              "?access=" +
              token,
          ),
        );
      });
      live.set(key, { server, ready });
      ready.catch(() => live.delete(key));
    }
    return {
      name: r.name,
      root,
      entry: r.entry,
      mode: "只读静态预览",
      route: await live.get(key).ready,
    };
  }
  return {
    entries,
    register,
    launch,
    close() {
      for (const { server } of live.values()) {
        server.close();
        server.closeAllConnections();
      }
      live.clear();
    },
  };
}
