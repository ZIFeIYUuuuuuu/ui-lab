import postcss from "postcss";
import ts from "typescript";
import type { DesignToken, ScanError } from "@ui-lab/contracts";
import { sourceOf, type SourceFile } from "./files.ts";
import { keyName, literalProperty, nodeLine, walk, type SyntaxFile } from "./syntax.ts";

function category(name: string): DesignToken["category"] {
  if (/font|typeface|leading|tracking/i.test(name)) return "font";
  if (/spacing|padding|gap|margin|size|^--space/i.test(name)) return "space";
  if (/radius|rounded/i.test(name)) return "radius";
  if (/shadow|elevation/i.test(name)) return "shadow";
  if (/color|^--(?:background|foreground|primary|accent|muted|border|ring)/i.test(name)) return "color";
  return "other";
}

function themeHint(text: string) {
  if (/\bdark\b/.test(text) && !/\blight\b/.test(text)) return "dark";
  if (/\blight\b/.test(text) && !/\bdark\b/.test(text)) return "light";
  return undefined;
}

const allowedValues = /^(?!.*(?:url\s*\(|https?:|BEGIN |password|api[_-]?key|secret))[\u0020-\u007e\u00a0-\uffff]{1,180}$/i;
const tailwindScales: Record<string, string> = {
  colors: "color", spacing: "space", fontFamily: "font", fontSize: "font",
  borderRadius: "radius", boxShadow: "shadow",
};

export function scanDesign(files: Map<string, SourceFile>, syntax: Map<string, SyntaxFile>, warnings: ScanError[]) {
  const tokens: DesignToken[] = [];
  const themes = new Set<string>();
  const themeProviders = new Set<string>();

  for (const file of files.values()) {
    if (!file.relativePath.endsWith(".css")) continue;
    try {
      const root = postcss.parse(file.text, { from: undefined });
      root.walkDecls("color-scheme", ({ value }) => {
        for (const theme of ["dark", "light"]) {
          if (value.split(/\s+/).includes(theme)) themes.add(theme);
        }
      });
      root.walkDecls(/^--/, (declaration) => {
        if (tokens.length >= 1200 || !allowedValues.test(declaration.value)) return;
        let theme: string | undefined;
        let parent = declaration.parent;
        while (parent && parent.type !== "root") {
          if (parent.type === "rule") theme ??= themeHint(parent.selector);
          if (parent.type === "atrule") theme ??= themeHint(parent.params);
          parent = parent.parent;
        }
        if (theme) themes.add(theme);
        tokens.push({
          ...sourceOf(file, "css-ast", "high", declaration.source?.start?.line),
          name: declaration.prop, value: declaration.value, theme, category: category(declaration.prop),
        });
      });
    } catch {
      if (warnings.length < 30) warnings.push({
        code: "partial-scan", relativePath: file.relativePath, message: "CSS could not be parsed.",
      });
    }
  }

  for (const { file, ast, imports } of syntax.values()) {
    walk(ast, (node) => {
      if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return;
      const name = node.tagName.getText(ast);
      const binding = imports.get(name);
      if (name !== "ThemeProvider" && binding?.imported !== "ThemeProvider" && !(name.endsWith(".ThemeProvider"))) return;
      themeProviders.add(binding?.specifier ?? name);
      for (const prop of node.attributes.properties) {
        if (!ts.isJsxAttribute(prop) || prop.name.getText(ast) !== "defaultTheme") continue;
        if (prop.initializer && ts.isStringLiteral(prop.initializer)) {
          const hint = themeHint(prop.initializer.text);
          if (hint) themes.add(hint);
        }
      }
    });

    if (!/(?:^|\/)tailwind\.config\.(?:[cm]?[jt]s)$/.test(file.relativePath)) continue;
    const configs: ts.ObjectLiteralExpression[] = [];
    walk(ast, (node) => {
      if (!ts.isObjectLiteralExpression(node)) return;
      const mode = literalProperty(node, "darkMode");
      if (mode && (ts.isStringLiteralLike(mode) || ts.isArrayLiteralExpression(mode))) themes.add("dark");
      const theme = literalProperty(node, "theme");
      if (theme && ts.isObjectLiteralExpression(theme)) {
        configs.push(theme);
        const extend = literalProperty(theme, "extend");
        if (extend && ts.isObjectLiteralExpression(extend)) configs.push(extend);
      }
    });
    for (const config of configs) {
      for (const [scale, type] of Object.entries(tailwindScales)) {
        const values = literalProperty(config, scale);
        if (!values || !ts.isObjectLiteralExpression(values)) continue;
        function add(current: ts.ObjectLiteralExpression, prefix: string) {
          for (const prop of current.properties) {
            if (!ts.isPropertyAssignment(prop) || tokens.length >= 1200) continue;
            const key = keyName(prop.name);
            if (!key) continue;
            const name = `${prefix}.${key}`;
            const value = prop.initializer;
            if (ts.isObjectLiteralExpression(value)) add(value, name);
            const display = ts.isStringLiteralLike(value) || ts.isNumericLiteral(value) ? value.text
              : ts.isArrayLiteralExpression(value) && value.elements.every(ts.isStringLiteralLike)
                ? value.elements.filter(ts.isStringLiteralLike).map((item) => item.text).join(", ") : undefined;
            if (!display || !allowedValues.test(display)) continue;
            tokens.push({
              ...sourceOf(file, "typescript-ast", "high", nodeLine(ast, prop)),
              name, value: display, category: type as DesignToken["category"],
            });
          }
        }
        add(values, scale);
      }
    }
  }
  return { tokens, themes: [...themes].sort(), themeProviders: [...themeProviders].sort() };
}
