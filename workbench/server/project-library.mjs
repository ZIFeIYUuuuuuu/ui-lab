import { configs, describe } from "../next/host.mjs";
import fs from "node:fs";
import path from "node:path";
import { projects, read, write, root } from "./projects.mjs";
import { codexLibrary } from "./codex-library.mjs";
import {
  writableRoot,
  grantWritable,
  versionEndpoint,
} from "./writable-host.mjs";
import { register } from "./registration.mjs";

import { readonlyHosts, localPages } from "./readonly-host.mjs";

const usage = "workbench/.local/project-history.json";
function recent() {
  if (!fs.existsSync(usage)) return [];
  return JSON.parse(read(usage));
}
function record(p, codexId) {
  const entries = recent();
  const old = entries.find((row) => row.id === p.id);
  const value = {
    id: p.id,
    codexId: codexId || old?.codexId || null,
    opened: new Date().toISOString(),
  };
  write(
    usage,
    JSON.stringify(
      [value, ...entries.filter((row) => row.id !== p.id)],
      null,
      2,
    ),
  );
}
function available(project) {
  const authorized = project.roots.flatMap((rootPath) => {
    try {
      const dir = fs.realpathSync(rootPath);
      return writableRoot(dir) ? [{ rootPath, dir }] : [];
    } catch {
      return [];
    }
  });
  return projects().flatMap((p) => {
    try {
      const source = fs.realpathSync(path.resolve(root, p.source));
      return authorized
        .filter(({ dir }) => source.startsWith(dir + path.sep))
        .map(({ rootPath }) => ({ ...p, root: rootPath }));
    } catch {
      return [];
    }
  });
}
export default function projectLibrary() {
  const library = codexLibrary();
  const views = readonlyHosts();
  return {
    name: "desktop-codex-project-library",
    configureServer(server) {
      server.middlewares.use("/api/project-host-version", versionEndpoint);
      server.httpServer?.once("close", () => {
        library.disconnect();
        views.close();
      });
      server.middlewares.use("/api/project-library", async (req, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        try {
          const host = req.headers.host || "";
          if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host))
            throw Error("请从本机工作台访问。");
          const origin = "http://" + host,
            url = new URL(req.url, origin);
          let data = {};
          if (req.method === "POST") {
            if (
              req.headers.origin !== origin ||
              !req.headers["content-type"]?.startsWith("application/json")
            )
              throw Error("请求来源无效。");
            let json = "";
            for await (const chunk of req) {
              json += chunk;
              if (json.length > 6144) throw Error("输入内容过长。");
            }
            data = JSON.parse(json);
          }
          const all = () =>
            projects().map(({ id, name, route, source }) => ({
              id,
              name,
              route,
              source,
            }));
          const summary = () => {
            const live = library.get(),
              known = [
                ...configs().map(describe),
                ...all(),
                ...views.entries(),
              ],
              history = recent();
            const entries = history
              .map((r) => ({ ...known.find((p) => p.id === r.id), ...r }))
              .filter((x) => x.route);
            const existing = known.filter(
              (p) =>
                !entries.some((r) => r.id === p.id) &&
                (p.id.startsWith("next-") ||
                  fs.existsSync("workbench/.local/" + p.id + ".json")),
            );
            return { ...live, history: entries, existing };
          };
          let result;
          if (req.method === "GET" && url.pathname === "/status")
            result = summary();
          else if (req.method === "POST" && url.pathname === "/models")
            result = await library.models();
          else if (req.method === "POST" && url.pathname === "/connect") {
            await library.discover();
            result = summary();
          } else if (req.method === "POST" && url.pathname === "/disconnect") {
            library.disconnect();
            result = summary();
          } else if (req.method === "GET" && url.pathname === "/options") {
            const selected = library
              .get()
              .projects.find((p) => p.id === url.searchParams.get("id"));
            if (!selected)
              throw Error("当前连接中找不到这个项目，请刷新列表。");
            const choices = available(selected);
            const registeredNext = configs()
              .filter((p) =>
                selected.roots.some(
                  (r) => p.dir === r || p.dir.startsWith(r + path.sep),
                ),
              )
              .map(describe);
            result = {
              registeredNext,
              roots: selected.roots.map((rootPath) => ({
                path: rootPath,
                authorized: writableRoot(rootPath),
                external: !(
                  rootPath === root || rootPath.startsWith(root + path.sep)
                ),
              })),
              choices: choices.map(({ id, name, route, root }) => ({
                id,
                name,
                route,
                root,
              })),
            };
          } else if (req.method === "POST" && url.pathname === "/pages") {
            const p = library.get().projects.find((p) => p.id === data.codexId);
            if (!p?.roots.includes(data.directory))
              throw Error("请选择当前连接中的真实项目根目录。");
            result = { pages: localPages(data.directory) };
          } else if (req.method === "POST" && url.pathname === "/view") {
            result = await views.launch(data.id, origin);
          } else if (req.method === "POST" && url.pathname === "/open") {
            let p;
            if (data.codexId) {
              const selected = library
                .get()
                .projects.find((p) => p.id === data.codexId);
              if (!selected)
                throw Error("Codex 未连接或项目已移除，请重新连接。");
              if (!selected.roots.includes(data.directory))
                throw Error("所选根目录与 Codex 项目不符。");
              const dir = fs.realpathSync(data.directory);
              if (data.readonly) {
                p = await views.register({
                  project: selected,
                  dir: data.directory,
                  entry: data.entry,
                  address: data.address,
                  kind: data.kind,
                });
              } else if (data.native) {
                p = await grantWritable({
                  directory: dir,
                  entry: data.entry,
                  address: data.address,
                  name: selected.name + " · " + path.basename(data.entry || ""),
                  confirmed: data.confirmWrite,
                  origin,
                });
              } else if (!writableRoot(dir))
                throw Error(
                  "当前服务的授权目录为 " +
                    root +
                    "。请在项目所有者授权后接入此目录。",
                );
              else if (data.id) {
                p = available({ roots: [dir] }).find((p) => p.id === data.id);
                if (!p) throw Error("该网页不在所选根目录内。");
              } else {
                const target = new URL(data.address, origin);
                const probe =
                  target.origin === origin &&
                  (await fetch(target, {
                    method: "HEAD",
                    redirect: "manual",
                    signal: AbortSignal.timeout(5000),
                  }));
                if (
                  !probe?.ok ||
                  !probe.headers.get("content-type")?.includes("text/html")
                )
                  throw Error(
                    "网页预览尚未启动，或地址未返回 HTML。请启动项目的开发服务并核对地址。",
                  );
                p = register(
                  {
                    directory: dir,
                    address: data.address,
                    name: data.name || selected.name,
                  },
                  origin,
                );
              }
            } else {
              p = [
                ...configs().map(describe),
                ...projects(),
                ...views.entries(),
              ].find((p) => p.id === data.id);
              if (!p) throw Error("找不到已接入的本地项目。");
            }
            record(p, data.codexId);
            const composite =
              /^(portrait|signal|terms|local-[a-f0-9]{16})$/.test(p.id) &&
              !data.classic;
            result = {
              id: p.id,
              route: p.route,
              workUrl:
                (p.readonly
                  ? "/workbench/projects/preview.html?project="
                  : "/workbench/studio/?project=") +
                encodeURIComponent(composite ? "sheet-" + p.id : p.id),
            };
          } else throw Error("请求方法或路径无效。");
          res.end(JSON.stringify(result));
        } catch (e) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: e.message }));
        }
      });
    },
  };
}
