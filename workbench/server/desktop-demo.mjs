import { build } from "vite";
import tailwind from "@tailwindcss/vite";
import path from "node:path";
import http from "node:http";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";

// Expose only the compiled assets of one registered demo, never the project tree.
export async function compileDemo(entry) {
  const root = process.cwd();
  const input = realpathSync(path.join(root, entry));
  if (
    !["components", "knowledge"].some((dir) =>
      input.startsWith(path.join(root, dir) + path.sep),
    ) ||
    !input.endsWith(".html")
  )
    throw Error("演示入口无效");
  const base = "/" + randomUUID() + "/";
  const bundle = await build({
    root,
    base,
    configFile: false,
    envDir: false,
    publicDir: false,
    logLevel: "error",
    plugins: [
      tailwind(),
      {
        name: "desktop-case",
        resolveId(id) {
          if (id === "virtual:fieldnotes-catalog") return "\0" + id;
        },
        load(id) {
          if (id === "\0virtual:fieldnotes-catalog") {
            const items = JSON.parse(
              readFileSync(
                path.join(root, "catalog/knowledge-index.json"),
                "utf8",
              ),
            );
            return (
              "export default " +
              JSON.stringify(
                items.filter((k) =>
                  input.startsWith(
                    path.dirname(path.join(root, k.manifestPath)) + path.sep,
                  ),
                ),
              )
            );
          }
        },
        transform(code, id) {
          if (!input.includes("/knowledge/") || !id.includes("/demo-lab/src/"))
            return;
          const dir =
            "/" +
            path.relative(root, path.resolve(path.dirname(input), "../.."));
          return code.replaceAll("/knowledge/**/", dir + "/");
        },
      },
    ],
    build: { write: false, minify: false, rollupOptions: { input } },
  });
  const assets = new Map(
    bundle.output.map((out) => [
      base + out.fileName,
      out.type === "chunk" ? out.code : out.source,
    ]),
  );
  const types = {
    ".js": "text/javascript",
    ".css": "text/css",
    ".html": "text/html; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
  };
  const server = http.createServer((req, res) => {
    const key = req.url.split("?")[0];
    if (!["GET", "HEAD"].includes(req.method) || !assets.has(key)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      "Content-Type": types[path.extname(key)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(assets.get(key));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return {
    url:
      "http://127.0.0.1:" +
      server.address().port +
      base +
      path.relative(root, input) +
      (input.startsWith(path.join(root, "knowledge") + path.sep)
        ? "?preview=terms"
        : ""),
    close() {
      server.close();
      server.closeAllConnections();
    },
  };
}
