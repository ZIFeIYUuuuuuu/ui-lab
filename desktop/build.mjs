import { build } from "esbuild";
import { build as buildRenderer } from "vite";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
const root = fileURLToPath(new URL(".", import.meta.url));
const lab = path.dirname(path.resolve(root));
process.chdir(lab);
const { previewScript } = await import("../workbench/next/preview-engine.mjs");
const output = path.join(root, "dist");
fs.mkdirSync(path.join(output, "main"), { recursive: true });
fs.mkdirSync(path.join(output, "walkthrough"), { recursive: true });
fs.copyFileSync(
  path.join(root, "src/renderer/walkthrough.html"),
  path.join(output, "walkthrough/index.html"),
);
const compile = (entry, outfile, format) =>
  build({
    entryPoints: [path.join(root, "src", entry)],
    outfile: path.join(output, outfile),
    platform: "node",
    target: "node22",
    packages: "external",
    bundle: true,
    format,
    sourcemap: true,
    legalComments: "eof",
    plugins: [
      {
        name: "shared-lab",
        setup(context) {
          context.onResolve(
            { filter: /^\.\.\/\.\.\/\.\.\/workbench\/.*\.m?js$/ },
            (args) => ({ path: args.path, external: true }),
          );
        },
      },
    ],
  });
await Promise.all([
  compile("main/index.ts", "main/index.js", "esm"),
  compile("main/scan-worker.ts", "main/scan-worker.js", "esm"),
  compile("preload/index.ts", "preload/index.cjs", "cjs"),
  compile("preload/host.ts", "preload/host.cjs", "cjs"),
  compile("preload/notes.ts", "preload/notes.cjs", "cjs"),
  build({
    entryPoints: [path.join(root, "src/renderer/Walkthrough.tsx")],
    outfile: path.join(output, "walkthrough/app.js"),
    bundle: true,
    format: "iife",
    jsx: "automatic",
    minify: true,
    platform: "browser",
    target: "chrome125",
    define: { "process.env.NODE_ENV": '"production"' },
  }),
  fs.promises.writeFile(
    path.join(output, "main/preview.js.txt"),
    await previewScript(),
  ),
  buildRenderer({
    configFile: false,
    envFile: false,
    root: path.join(root, "src/renderer"),
    base: "./",
    esbuild: { jsx: "automatic" },
    build: {
      outDir: path.join(output, "renderer"),
      emptyOutDir: true,
      reportCompressedSize: true,
    },
  }),
]);
