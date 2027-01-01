import fs from "node:fs";
import path from "node:path";
import { catalog } from "./component-catalog.mjs";

const sources = JSON.parse(fs.readFileSync("components/gallery-sources.json"));
const ids = new Set(
  JSON.parse(fs.readFileSync("components/registry.json")).items.map(
    (row) => row.id,
  ),
);
export function galleryApi() {
  return {
    name: "gallery-sources",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, "http://localhost");
        if (url.pathname !== "/api/gallery/source") return next();
        const id = url.searchParams.get("id"),
          index = url.searchParams.get("index");
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("X-Content-Type-Options", "nosniff");
        try {
          if (
            req.method !== "GET" ||
            !ids.has(id) ||
            !Object.hasOwn(sources, id)
          )
            throw Error();
          const row = sources[id];
          if (index === null) return res.end(JSON.stringify(row));
          if (!/^\d{1,4}$/.test(index)) throw Error();
          const file = row.files[Number(index)];
          const pkg = file.match(
            /^node_modules\/((?:@[\w.-]+\/)?[\w.-]+)\//,
          )?.[1];
          const root =
            pkg && row.dependencies.includes(pkg)
              ? "node_modules/" + pkg
              : "components";
          const expected = path.resolve(
            fs.realpathSync(root),
            path.relative(root, file),
          );
          if (
            !expected.startsWith(fs.realpathSync(root) + path.sep) ||
            fs.realpathSync(file) !== expected
          )
            throw Error();
          let text = await fs.promises.readFile(file, "utf8");
          if (pkg) {
            const map = file + ".map";
            if (
              fs.existsSync(map) &&
              fs.realpathSync(map) === expected + ".map"
            ) {
              const original = JSON.parse(
                await fs.promises.readFile(map, "utf8"),
              ).sourcesContent;
              if (original?.length === 1 && original[0]) text = original[0];
            }
            if (
              text.split("\n").some((line) => line.length > 500) &&
              /\.m?js$/.test(file)
            ) {
              try {
                text = await (
                  await import("prettier")
                ).format(text, { parser: "babel-ts" });
              } catch {}
            }
          }
          res.end(JSON.stringify({ text }));
        } catch {
          res.statusCode = 404;
          res.end("{}");
        }
      });
    },
  };
}

// No project, registration, editing or AI endpoints in the embedded server.
export async function startGallery() {
  const { createServer } = await import("vite");
  const tailwind = (await import("@tailwindcss/vite")).default;
  const server = await createServer({
    configFile: false,
    envFile: false,
    publicDir: false,
    cacheDir: "node_modules/.vite-gallery",
    plugins: [
      galleryApi(),
      tailwind(),
      {
        name: "gallery-only",
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const pathname = new URL(req.url, "http://localhost").pathname;
            if (pathname === "/api/studio/components") {
              res.setHeader("Content-Type", "application/json");
              return res.end(JSON.stringify(catalog()));
            }
            if (
              !/^\/(?:components|node_modules|@vite|@id|@fs)\//.test(pathname)
            ) {
              res.statusCode = 404;
              return res.end();
            }
            next();
          });
        },
      },
    ],
    optimizeDeps: {
      entries: ["components/**/demo.html"],
      include: ["react", "react-dom/client", "lucide-react", "motion/react"],
    },
    server: {
      host: "127.0.0.1",
      port: 0,
      hmr: false,
      cors: false,
      fs: { allow: ["components", "node_modules"] },
      watch: null,
    },
  });
  await server.listen();
  return {
    url: "http://127.0.0.1:" + server.httpServer.address().port,
    close: () => server.close(),
  };
}
