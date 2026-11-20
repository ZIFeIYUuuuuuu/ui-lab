import ts from "typescript";
import type { Framework, ProjectRoute } from "@ui-lab/contracts";
import { sourceOf, type SourceFile } from "./files.ts";
import { literalProperty, nodeLine, walk, type SyntaxFile } from "./syntax.ts";

const extension = /\.(?:tsx?|jsx?|mdx)$/;
const frameworkRoutes = new Set(["createBrowserRouter", "createHashRouter", "createMemoryRouter"]);

function url(segments: string[]) {
  return "/" + segments.filter(Boolean).join("/");
}

function combine(parent: string, child: string) {
  return child.startsWith("/") ? child : url([parent.replace(/^\/|\/$/g, ""), child]);
}

export function scanRoutes(files: Map<string, SourceFile>, syntax: Map<string, SyntaxFile>, frameworks: Framework[]) {
  const routes: ProjectRoute[] = [];
  const add = (file: SourceFile, path: string, framework: Framework, line?: number) => {
    if (routes.length >= 500 || path.length > 512 || /[\r\n\u0000]/.test(path)) return;
    routes.push({ ...sourceOf(file, line ? "typescript-ast" : "filesystem", "high", line), path, framework });
  };
  const has = (name: Framework) => frameworks.includes(name);

  for (const file of files.values()) {
    const path = file.relativePath.replace(/^src\//, "");
    if (has("Next.js") && path.startsWith("app/") && /\/page\.(?:tsx?|jsx?|mdx)$/.test(path)) {
      const segments = path.split("/").slice(1, -1).filter((part) => !/^\([^)]*\)$/.test(part) && !part.startsWith("@"));
      if (!segments.some((part) => part.startsWith("_") || part.startsWith("("))) add(file, url(segments), "Next.js");
    }
    if (has("Next.js") && path.startsWith("pages/") && extension.test(path)) {
      const segments = path.slice(6).replace(extension, "").split("/");
      if (segments[0] !== "api" && !segments[0].startsWith("_")) {
        if (segments.at(-1) === "index") segments.pop();
        add(file, url(segments), "Next.js");
      }
    }
    if (has("Remix") && path.startsWith("app/routes/") && extension.test(path)) {
      const route = path.slice("app/routes/".length).replace(extension, "").replace(/\/route$/, "");
      if (route.includes("/")) continue;
      const segments = route.split(".").filter((part) => !part.startsWith("_"))
        .map((part) => part === "$" ? "*" : part.startsWith("$") ? ":" + part.slice(1) : part.replace(/_$/, ""));
      add(file, url(segments), "Remix");
    }
    if (has("Vite") && path === "index.html") add(file, "/", "Vite");
  }

  if (has("React Router")) {
    for (const { file, ast, imports } of syntax.values()) {
      const routerBinding = (text: string) => {
        const [binding, member] = text.split(".");
        const imported = imports.get(binding);
        if (!imported || !/^react-router(?:-dom)?$/.test(imported.specifier)) return undefined;
        return imported.imported === "*" ? member : imported.imported;
      };
      const addRoute = (path: string, node: ts.Node) => add(file, path, "React Router", nodeLine(ast, node));
      const jsxParents = new Map<ts.Node, string>();

      function objects(list: ts.ArrayLiteralExpression, parent: string) {
        for (const item of list.elements) {
          if (!ts.isObjectLiteralExpression(item)) continue;
          const path = literalProperty(item, "path");
          const index = literalProperty(item, "index");
          const next = path && ts.isStringLiteralLike(path) ? combine(parent, path.text) : parent;
          if (path && ts.isStringLiteralLike(path) || index?.kind === ts.SyntaxKind.TrueKeyword) addRoute(next, item);
          const children = literalProperty(item, "children");
          if (children && ts.isArrayLiteralExpression(children)) objects(children, next);
        }
      }

      walk(ast, (node) => {
        if (ts.isCallExpression(node) && frameworkRoutes.has(routerBinding(node.expression.getText(ast)) ?? "")) {
          const config = node.arguments[0];
          if (config && ts.isArrayLiteralExpression(config)) objects(config, "/");
        }
        if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return;
        if (routerBinding(node.tagName.getText(ast)) !== "Route") return;
        let parent: ts.Node | undefined = node.parent;
        while (parent && !jsxParents.has(parent)) parent = parent.parent;
        const base = parent ? jsxParents.get(parent)! : "/";
        const props = node.attributes.properties.filter(ts.isJsxAttribute);
        const path = props.find((prop) => prop.name.getText(ast) === "path")?.initializer;
        const index = props.some((prop) => prop.name.getText(ast) === "index" && !prop.initializer);
        const pathValue = path && (ts.isStringLiteral(path) ? path.text
          : ts.isJsxExpression(path) && path.expression && ts.isStringLiteralLike(path.expression) ? path.expression.text : undefined);
        const next = typeof pathValue === "string" ? combine(base, pathValue) : base;
        if (index || typeof pathValue === "string") addRoute(next, node);
        if (ts.isJsxOpeningElement(node)) jsxParents.set(node.parent, next);
      });
    }
  }
  return routes.sort((a, b) => a.path.localeCompare(b.path) || a.relativePath.localeCompare(b.relativePath) || (a.line ?? 0) - (b.line ?? 0));
}
