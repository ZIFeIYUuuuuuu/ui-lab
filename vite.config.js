import { galleryApi } from "./workbench/server/gallery.mjs";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import studio from "./workbench/server/plugin.mjs";
import registration from "./workbench/server/registration.mjs";
import projectLibrary from "./workbench/server/project-library.mjs";
import motion from "./workbench/motion/plugin.mjs";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const examples = JSON.parse(fs.readFileSync("catalog/example-registry.json"));
const knowledgeDirectory = path.resolve("knowledge");

// test_ui is a standalone study with its own package and lockfile.
function studyInputs() {
  const entry = path.resolve("test_ui/index.html");
  if (!fs.existsSync(entry)) return [];
  try {
    createRequire(entry).resolve("three");
    return [entry];
  } catch (error) {
    if (error.code !== "MODULE_NOT_FOUND") throw error;
    return [];
  }
}

const catalogPath = path.resolve("catalog/knowledge-index.json");
const catalogId = "virtual:fieldnotes-catalog";

function catalogSummary() {
  return {
    name: "fieldnotes-catalog-summary",
    resolveId(id) {
      return id === catalogId ? "\0" + id : null;
    },
    load(id) {
      if (id !== "\0" + catalogId) return null;
      this.addWatchFile(catalogPath);
      const entries = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
      const keys = ["id", "name", "kind", "componentTypes", "summary", "manifestPath", "evidenceLevel", "reviewStatus", "demoVerificationStatus"];
      const summary = entries.map((entry) => Object.fromEntries(keys.map((key) => [key, entry[key]])));
      return "export default " + JSON.stringify(summary);
    },
    handleHotUpdate({ file, server }) {
      if (file !== catalogPath) return;
      const module = server.moduleGraph.getModuleById("\0" + catalogId);
      if (module) server.moduleGraph.invalidateModule(module);
      server.ws.send({ type: "full-reload" });
      return [];
    },
  };
}

function knowledgeAssets() {
  return {
    name: "fieldnotes-knowledge-assets",
    transformIndexHtml(html) {
      return html.includes('rel="icon"') ? undefined : [
        { tag: "link", attrs: { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }, injectTo: "head" },
      ];
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!request.url?.endsWith("?fieldnotes-source")) return next();
        const url = new URL(request.url, "http://localhost");
        if (!url.pathname.startsWith("/knowledge/")) return next();
        let relative;
        try {
          relative = decodeURIComponent(url.pathname.slice("/knowledge/".length));
        } catch {
          response.statusCode = 400;
          return response.end();
        }
        const file = path.resolve(knowledgeDirectory, relative);
        if (!file.startsWith(knowledgeDirectory + path.sep) || !/\.(md|jsx|css|json)$/.test(file)) {
          response.statusCode = 404;
          return response.end();
        }
        fs.readFile(file, "utf8", (error, text) => {
          response.statusCode = error ? 404 : 200;
          response.setHeader("Content-Type", "text/plain; charset=utf-8");
          response.end(error ? "" : text);
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [galleryApi(), tailwindcss(), registration(), projectLibrary(), studio(), motion(), catalogSummary(), knowledgeAssets()],
  optimizeDeps: {
    // Start from the actual page families; an unavailable optional build input
    // must not prevent discovery of imports used by the other open windows.
    entries: ["index.html", "archive/index.html", "demo-lab/index.html", "components/**/demo.html", "workbench/**/index.html", "knowledge/**/examples/*/index.html"],
    include: ["lucide-react", "motion/react", "clsx", "tailwind-merge", "react", "react-dom/client", "marked", "@mantine/core", "@ariakit/react", "react-photo-view"],
  },
  server: { watch: { ignored: ["**/.ui-lab-build-*/**", "**/workbench/.local/**", "**/reports/workbench*/**"] }, port: 5173, fs: { allow: [process.cwd()] } },
  build: {
    license: {fileName:"libraries/bundled-licenses.md"},
    rollupOptions: {
      input: [path.resolve("workbench/index.html"), path.resolve("workbench/projects/index.html"), path.resolve("workbench/projects/preview.html"), path.resolve("workbench/studio/index.html"), path.resolve("workbench/portrait/index.html"), ...studyInputs(), path.resolve("workbench/terms/index.html"), path.resolve("workbench/motion/index.html"), path.resolve("workbench/connect/index.html"), path.resolve("index.html"), path.resolve("archive/index.html"), path.resolve("demo-lab/index.html"), ...examples.map((example) => path.resolve(example.path))],
    },
  },
});
