import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const root = fs.realpathSync(process.cwd());
const registry = path.join(root, "workbench", ".local", "registered");
function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}
function inside(folder, file) {
  const relative = path.relative(folder, file);
  return (
    !path.isAbsolute(relative) &&
    relative !== ".." &&
    !relative.startsWith(".." + path.sep)
  );
}
function realDirectory(input) {
  requireValue(
    typeof input === "string" && input.trim().length > 0,
    "请选择项目目录。",
  );
  const directory = fs.realpathSync(path.resolve(root, input));
  requireValue(
    inside(root, directory) && fs.statSync(directory).isDirectory(),
    "项目目录超出了本地工作区。",
  );
  return directory;
}
function realEntry(directory, route) {
  const pathname = decodeURIComponent(
    new URL(route, "http://localhost").pathname,
  );
  requireValue(
    !pathname.includes("\\") && !pathname.includes("\0"),
    "预览地址格式无效。",
  );
  let file = path.resolve(root, "." + pathname);
  requireValue(inside(root, file), "预览路径超出了本地工作区。");
  if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  file = fs.realpathSync(file);
  requireValue(inside(directory, file), "预览地址指向所选项目目录以外的文件。");
  requireValue(
    path.extname(file).toLowerCase() === ".html" && fs.statSync(file).isFile(),
    "请选择实际 HTML 页面的预览地址。",
  );
  requireValue(
    !inside(path.join(root, "workbench"), file),
    "请选择正在设计的宿主页面。",
  );
  return file;
}
function safeRegistry(create = false) {
  const local = path.dirname(registry);
  for (const folder of [local, registry]) {
    if (create && !fs.existsSync(folder)) fs.mkdirSync(folder);
    requireValue(
      fs.realpathSync(folder) === folder && inside(root, folder),
      "登记目录越界或已被重定向。",
    );
  }
}
function describe({ directory, route, name }, existing = false) {
  directory = realDirectory(directory);
  const entry = realEntry(directory, route);
  const id =
    "local-" +
    createHash("sha256")
      .update(path.relative(root, entry))
      .digest("hex")
      .slice(0, 16);
  const skin = path.join(path.dirname(entry), id + ".css");
  if (existing)
    requireValue(
      fs.realpathSync(skin) === skin && fs.statSync(skin).isFile(),
      "候选样式文件不存在或已被重定向。",
    );
  const relative = (file) =>
    path.relative(root, file).split(path.sep).join("/");
  return {
    id,
    name: name.trim().slice(0, 90),
    route,
    doc: "/workbench/sdk/README.md",
    source: relative(entry),
    file: relative(skin),
    area: "body",
    caption: "body",
    directory: relative(directory) || ".",
  };
}
export function registeredProjects() {
  if (!fs.existsSync(registry)) return [];
  safeRegistry();
  const projects = [];
  for (const filename of fs.readdirSync(registry)) {
    if (!/^local-[0-9a-f]{16}\.json$/.test(filename)) continue;
    const file = path.join(registry, filename);
    try {
      requireValue(fs.realpathSync(file) === file, "无效的登记文件。");
      const p = describe(JSON.parse(fs.readFileSync(file, "utf8")), true);
      if (filename === p.id + ".json") projects.push(p);
    } catch {
      /* Skip moved sources and invalid records; never mutate a stale destination. */
    }
  }
  return projects;
}
export function register(body, origin) {
  requireValue(
    typeof body.address === "string" && body.address.trim(),
    "请填写预览地址。",
  );
  const url = new URL(body.address, origin);
  requireValue(
    url.origin === origin && !url.username && !url.password,
    "请填写当前工作台服务上的真实预览地址。",
  );
  requireValue(
    !url.searchParams.has("studioVersion") &&
      !url.searchParams.has("studioProject"),
    "请使用宿主原网页地址。",
  );
  const route = url.pathname + url.search + url.hash;
  const directory = realDirectory(body.directory);
  const entry = realEntry(directory, route);
  const html = fs.readFileSync(entry, "utf8");
  const name = String(
    body.name ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ||
      path.basename(directory),
  );
  const p = describe({ directory, route, name });
  safeRegistry(true);
  const file = path.join(registry, p.id + ".json");
  if (fs.existsSync(file)) {
    const previous = registeredProjects().find((x) => x.id === p.id);
    requireValue(
      previous &&
        previous.route === p.route &&
        previous.directory === p.directory,
      "此页面已经有另一份接入配置，请打开原登记项目。",
    );
    return previous;
  }
  requireValue(
    !/data-studio-project|studio integration|connectStudio\s*\(|(?:src|href)\s*=\s*["'][^"']*(?:\/|^)studio\.(?:js|mjs|ts)["']/i.test(
      html,
    ),
    "该页面已有自定义 SDK 接入，已保留原配置。",
  );
  requireValue(
    !fs.existsSync(path.join(root, p.file)),
    "页面旁存在同名主题文件，请保留现有配置。",
  );
  fs.writeFileSync(
    path.join(root, p.file),
    "/* " + p.id + " · 工作台主题 */\n",
    { flag: "wx" },
  );
  try {
    fs.writeFileSync(
      file,
      JSON.stringify(
        { directory: p.directory, route: p.route, name: p.name },
        null,
        2,
      ) + "\n",
      { flag: "wx" },
    );
  } catch (error) {
    fs.unlinkSync(path.join(root, p.file));
    throw error;
  }
  return p;
}
function files(input) {
  const directory = realDirectory(input || ".");
  const entries = fs
    .readdirSync(directory, { withFileTypes: true })
    .filter(
      (entry) =>
        !entry.name.startsWith(".") &&
        !["node_modules", "dist"].includes(entry.name),
    );
  const relative =
    path.relative(root, directory).split(path.sep).join("/") || ".";
  return {
    directory: relative,
    parent: relative === "." ? null : path.dirname(relative),
    folders: entries
      .filter((x) => x.isDirectory())
      .map((x) => x.name)
      .sort(),
    pages: entries
      .filter((x) => x.isFile() && /\.html$/i.test(x.name))
      .map((x) => x.name)
      .sort(),
  };
}
export default function registration() {
  return {
    name: "workbench-local-registration",
    transformIndexHtml: {
      order: "pre",
      handler(_html, context) {
        const project = registeredProjects().find(
          (p) => path.resolve(root, p.source) === context.filename,
        );
        if (!project) return;
        const css =
          "/" +
          project.file.split("/").map(encodeURIComponent).join("/") +
          "?inline";
        return [
          {
            tag: "script",
            attrs: { type: "module", "data-studio-project": project.id },
            children:
              'import {connectStudio} from "/workbench/sdk/index.js"; import appliedCSS from ' +
              JSON.stringify(css) +
              "; connectStudio({project:" +
              JSON.stringify(project.id) +
              ',appliedCSS,doc:"/workbench/sdk/README.md"});',
            injectTo: "body",
          },
        ];
      },
    },
    configureServer(server) {
      server.middlewares.use("/api/local-projects", async (req, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        try {
          const host = req.headers.host || "";
          requireValue(
            /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host),
            "仅接受本机接入请求。",
          );
          const origin = "http://" + host;
          const url = new URL(req.url, origin);
          let result;
          if (req.method === "GET" && url.pathname === "/directories")
            result = files(url.searchParams.get("path"));
          else if (req.method === "POST" && url.pathname === "/register") {
            requireValue(
              req.headers.origin === origin &&
                req.headers["content-type"]?.startsWith("application/json"),
              "接入请求来源无效。",
            );
            let json = "";
            for await (const chunk of req) {
              json += chunk;
              requireValue(json.length <= 6144, "输入内容过长。");
            }
            result = register(JSON.parse(json), origin);
          } else throw new Error("请求路径无效。");
          res.end(JSON.stringify(result));
        } catch (error) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              error:
                error.code === "ENOENT"
                  ? "找不到页面或目录，请核对本地路径与预览地址。"
                  : error.message,
            }),
          );
        }
      });
    },
  };
}
