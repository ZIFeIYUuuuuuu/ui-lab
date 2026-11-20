import { posix } from "node:path";
import ts from "typescript";
import type { SourceFile } from "./files.ts";

export interface ImportBinding {
  specifier: string;
  imported: string;
}

export interface SyntaxFile {
  file: SourceFile;
  ast: ts.SourceFile;
  imports: Map<string, ImportBinding>;
}

export function walk(node: ts.Node, visit: (node: ts.Node) => void) {
  const pending = [node];
  while (pending.length) {
    const current = pending.pop()!;
    visit(current);
    const children: ts.Node[] = [];
    current.forEachChild((child) => { children.push(child); });
    pending.push(...children.reverse());
  }
}

export function parseSyntax(files: Map<string, SourceFile>) {
  const result = new Map<string, SyntaxFile>();
  for (const file of files.values()) {
    if (!/\.(tsx?|[mc]?jsx?)$/.test(file.relativePath) || file.relativePath.endsWith(".d.ts")) continue;
    const ast = ts.createSourceFile(file.relativePath, file.text, ts.ScriptTarget.Latest, true);
    const imports = new Map<string, ImportBinding>();

    for (const statement of ast.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      const specifier = statement.moduleSpecifier.text;
      const clause = statement.importClause;
      if (!clause || clause.isTypeOnly) continue;
      if (clause.name) imports.set(clause.name.text, { specifier, imported: "default" });
      if (clause.namedBindings && ts.isNamespaceImport(clause.namedBindings)) {
        imports.set(clause.namedBindings.name.text, { specifier, imported: "*" });
      }
      if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const element of clause.namedBindings.elements) {
          if (!element.isTypeOnly) imports.set(element.name.text, {
            specifier, imported: (element.propertyName ?? element.name).text,
          });
        }
      }
    }
    result.set(file.relativePath, { file, ast, imports });
  }
  return result;
}

export function createResolver(files: Map<string, SourceFile>, syntax: Map<string, SyntaxFile>) {
  const aliases: Array<{ prefix: string; suffix: string; targets: string[] }> = [];
  let base = ".";
  const config = files.get("tsconfig.json") ?? files.get("jsconfig.json");
  if (config) {
    const result = ts.parseConfigFileTextToJson(config.relativePath, config.text);
    const options = result.config?.compilerOptions;
    if (typeof options?.baseUrl === "string") base = options.baseUrl;
    if (options?.paths && typeof options.paths === "object") {
      for (const [key, value] of Object.entries(options.paths)) {
        if (!Array.isArray(value) || !key.includes("*")) continue;
        const [prefix, suffix] = key.split("*");
        aliases.push({ prefix, suffix, targets: value.filter((target) => typeof target === "string") });
      }
    }
  }

  function match(path: string) {
    const normalized = posix.normalize(path);
    if (normalized.startsWith("../") || posix.isAbsolute(normalized)) return undefined;
    if (syntax.has(normalized)) return normalized;
    const stem = normalized.replace(/\.[mc]?jsx?$/, "");
    for (const extension of [".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs"]) {
      if (syntax.has(stem + extension)) return stem + extension;
      const index = posix.join(normalized, "index" + extension);
      if (syntax.has(index)) return index;
    }
    return undefined;
  }

  return (from: string, specifier: string) => {
    if (specifier.startsWith(".")) return match(posix.join(posix.dirname(from), specifier));
    for (const alias of aliases) {
      if (!specifier.startsWith(alias.prefix) || !specifier.endsWith(alias.suffix)) continue;
      const middle = specifier.slice(alias.prefix.length, specifier.length - alias.suffix.length);
      for (const target of alias.targets) {
        const found = match(posix.join(base, target.replace("*", middle)));
        if (found) return found;
      }
    }
    return undefined;
  };
}

export function nodeLine(ast: ts.SourceFile, node: ts.Node) {
  return ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1;
}

export function keyName(node: ts.PropertyName | undefined) {
  return node && (ts.isIdentifier(node) || ts.isStringLiteralLike(node) || ts.isNumericLiteral(node))
    ? node.text : undefined;
}

export function literalProperty(node: ts.ObjectLiteralExpression, name: string) {
  return node.properties.find((property): property is ts.PropertyAssignment =>
    ts.isPropertyAssignment(property) && keyName(property.name) === name)?.initializer;
}
