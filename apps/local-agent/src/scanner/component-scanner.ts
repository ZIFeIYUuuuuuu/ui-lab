import ts from "typescript";
import type { ComponentKind, ComponentProp, ComponentRecord, ProjectRoute } from "@ui-lab/contracts";
import { sourceOf } from "./files.ts";
import { keyName, literalProperty, nodeLine, walk, type SyntaxFile } from "./syntax.ts";

type Resolver = (from: string, specifier: string) => string | undefined;

const native = new Set(
  ("a article aside audio b blockquote br button canvas caption circle code col colgroup data datalist dd details dialog div dl dt em fieldset figcaption figure footer form g h1 h2 h3 h4 h5 h6 header hr i iframe img input label legend li line link main mark menu meter nav ol optgroup option output p path picture polygon pre progress q rect s section select small source span strong sub summary sup svg table tbody td template textarea tfoot th thead time title tr track ul use video").split(" "),
);
const wrapper = /(?:^|\.)(?:memo|forwardRef)$/;

function unwrap(node: ts.Node): ts.Node {
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) {
    return unwrap(node.expression);
  }
  if (ts.isCallExpression(node) && wrapper.test(node.expression.getText()) && node.arguments[0]) {
    return unwrap(node.arguments[0]);
  }
  return node;
}

function hasModifier(node: ts.Node, kind: ts.SyntaxKind) {
  return ts.canHaveModifiers(node) && Boolean(ts.getModifiers(node)?.some((modifier) => modifier.kind === kind));
}

function declarationProps(node: ts.Node, original: ts.Node, ast: ts.SourceFile): ComponentProp[] {
  const parameter = (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node))
    ? node.parameters[0] : undefined;
  const parameterType = parameter?.type ?? (ts.isCallExpression(original) && wrapper.test(original.expression.getText(ast))
    ? original.typeArguments?.at(-1) : undefined);
  const found = new Map<string, ComponentProp>();
  const visited = new Set<string>();

  function typeMembers(type: ts.TypeNode | undefined) {
    if (!type) return;
    if (ts.isTypeLiteralNode(type)) {
      members(type.members);
    } else if (ts.isIntersectionTypeNode(type)) {
      type.types.forEach(typeMembers);
    } else if (ts.isTypeReferenceNode(type) && ts.isIdentifier(type.typeName) && !visited.has(type.typeName.text)) {
      const name = type.typeName.text;
      visited.add(name);
      for (const statement of ast.statements) {
        if (ts.isInterfaceDeclaration(statement) && statement.name.text === name) members(statement.members);
        if (ts.isTypeAliasDeclaration(statement) && statement.name.text === name) typeMembers(statement.type);
      }
    }
  }

  function members(items: ts.NodeArray<ts.TypeElement>) {
    for (const item of items) {
      if (!ts.isPropertySignature(item)) continue;
      const name = keyName(item.name);
      if (name) found.set(name, { name, type: item.type?.getText(ast).slice(0, 160) ?? "unknown", required: !item.questionToken });
    }
  }

  typeMembers(parameterType);
  if (parameter && ts.isObjectBindingPattern(parameter.name)) {
    for (const element of parameter.name.elements) {
      if (element.dotDotDotToken) continue;
      const name = keyName(element.propertyName ?? (ts.isIdentifier(element.name) ? element.name : undefined));
      if (name && !found.has(name)) found.set(name, { name, type: "unknown", required: false });
    }
  }
  return [...found.values()].slice(0, 80);
}

function collectVariants(ast: ts.SourceFile, imports: SyntaxFile["imports"]) {
  const variants = new Map<string, { definitions: ComponentRecord["variants"]; library?: string }>();
  for (const statement of ast.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const variable of statement.declarationList.declarations) {
      const initializer = variable.initializer;
      if (!ts.isIdentifier(variable.name) || !initializer || !ts.isCallExpression(initializer)) continue;
      const expression = initializer.expression.getText(ast);
      const binding = imports.get(expression.split(".")[0]);
      if (binding?.imported !== "cva" && !/(?:^|\.)cva$/.test(expression)) continue;
      const config = initializer.arguments[1];
      if (!config || !ts.isObjectLiteralExpression(config)) continue;
      const options = literalProperty(config, "variants");
      if (!options || !ts.isObjectLiteralExpression(options)) continue;
      const definitions = options.properties.flatMap((property) => {
        if (!ts.isPropertyAssignment(property) || !ts.isObjectLiteralExpression(property.initializer)) return [];
        const name = keyName(property.name);
        if (!name) return [];
        return [{ name, options: property.initializer.properties.flatMap((item) => keyName(item.name) ?? []) }];
      });
      variants.set(variable.name.text, { definitions, library: binding?.specifier });
    }
  }
  return variants;
}

function routesBySource(syntax: Map<string, SyntaxFile>, routes: ProjectRoute[], resolve: Resolver) {
  const routeFiles = new Map<string, Set<string>>();
  for (const route of routes) {
    const pending = [route.relativePath];
    const seen = new Set<string>();
    while (pending.length) {
      const path = pending.pop()!;
      if (seen.has(path)) continue;
      seen.add(path);
      const associated = routeFiles.get(path) ?? new Set<string>();
      associated.add(route.path);
      routeFiles.set(path, associated);
      const current = syntax.get(path);
      if (current) {
        for (const statement of current.ast.statements) {
          if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
          const binding = statement.moduleSpecifier;
          if (!binding || !ts.isStringLiteral(binding)) continue;
          if (ts.isImportDeclaration(statement) && statement.importClause?.isTypeOnly) continue;
          if (ts.isExportDeclaration(statement) && statement.isTypeOnly) continue;
          const next = resolve(path, binding.text);
          if (next) pending.push(next);
        }
      }
    }
  }
  return routeFiles;
}

export function scanComponents(syntax: Map<string, SyntaxFile>, routes: ProjectRoute[], resolve: Resolver, dependencies: Set<string>) {
  const records = new Map<string, ComponentRecord>();
  const exports = new Map<string, Map<string, ComponentRecord>>();
  const directRoutes = new Set(routes.map((route) => route.relativePath));
  const associated = routesBySource(syntax, routes, resolve);

  for (const { file, ast, imports } of syntax.values()) {
    const declarations = new Map<string, ComponentRecord>();
    const available = new Map<string, ComponentRecord>();
    exports.set(file.relativePath, available);
    const variantConfig = collectVariants(ast, imports);

    function add(name: string, original: ts.Node, exportAs?: string) {
      if (records.size >= 1000 || !/^[A-Z][A-Za-z0-9_$]{0,95}$/.test(name)) return;
      const node = unwrap(original);
      if (!(ts.isFunctionLike(node) || ts.isClassDeclaration(node))) return;
      let renders = false;
      const referenced = new Set<string>();
      const style = new Set<string>();
      walk(node, (child) => {
        if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child) || ts.isJsxFragment(child)) renders = true;
        if (ts.isIdentifier(child)) referenced.add(child.text);
        if (ts.isCallExpression(child) && /(?:^|\.)createElement$/.test(child.expression.getText(ast))) renders = true;
        if (ts.isJsxAttribute(child)) {
          const name = child.name.getText(ast);
          if (name === "className") style.add("Class names");
          else if (name === "style") style.add("Inline styles");
        }
      });
      const annotated = ts.isCallExpression(original) && wrapper.test(original.expression.getText(ast));
      if (!renders && !annotated) return;
      const id = `${file.relativePath}#${name}`;
      const configurations = [...variantConfig].filter(([key]) => referenced.has(key)).map(([, config]) => config);
      const dependencies = new Set(configurations.flatMap(({ library }) => library ?? []));
      for (const reference of referenced) {
        const specifier = imports.get(reference)?.specifier;
        if (specifier) dependencies.add(specifier);
      }
      const record: ComponentRecord = {
        ...sourceOf(file, "typescript-ast", renders ? "high" : "medium", nodeLine(ast, node)),
        id, name, kind: directRoutes.has(file.relativePath) && exportAs === "default" ? "page" : "custom",
        props: declarationProps(node, original, ast),
        variants: configurations.flatMap(({ definitions }) => definitions),
        dependencies: [...dependencies].slice(0, 50),
        usageCount: 0, usages: [],
        styleSummary: [...style],
      };
      if (record.dependencies.some((value) => /\.module\.(?:css|scss|sass|less)$/.test(value))) record.styleSummary.push("CSS Modules");
      if (record.variants.length) record.styleSummary.push("Class variants");
      records.set(id, record);
      declarations.set(name, record);
      if (exportAs) available.set(exportAs, record);
    }

    for (const statement of ast.statements) {
      if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) {
        const defaultExport = hasModifier(statement, ts.SyntaxKind.DefaultKeyword);
        const name = statement.name?.text ?? (defaultExport && directRoutes.has(file.relativePath) ? "Page" : "DefaultComponent");
        add(name, statement, defaultExport ? "default" : hasModifier(statement, ts.SyntaxKind.ExportKeyword) ? name : undefined);
      } else if (ts.isVariableStatement(statement)) {
        const exported = hasModifier(statement, ts.SyntaxKind.ExportKeyword);
        for (const item of statement.declarationList.declarations) {
          if (ts.isIdentifier(item.name) && item.initializer) add(item.name.text, item.initializer, exported ? item.name.text : undefined);
        }
      } else if (ts.isExportAssignment(statement) && !ts.isIdentifier(statement.expression)) {
        add(directRoutes.has(file.relativePath) ? "Page" : "DefaultComponent", statement.expression, "default");
      }
    }
    for (const statement of ast.statements) {
      if (ts.isExportAssignment(statement) && ts.isIdentifier(statement.expression)) {
        const record = declarations.get(statement.expression.text);
        if (record) available.set("default", record);
      }
      if (ts.isExportDeclaration(statement) && !statement.moduleSpecifier && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
        for (const element of statement.exportClause.elements) {
          const record = declarations.get((element.propertyName ?? element.name).text);
          if (record) available.set(element.name.text, record);
        }
      }
    }
    const page = available.get("default");
    if (page && directRoutes.has(file.relativePath)) page.kind = "page";
  }

  function exported(path: string, name: string, seen = new Set<string>()): ComponentRecord | undefined {
    if (seen.size >= 30 || seen.has(path)) return undefined;
    seen.add(path);
    const local = exports.get(path)?.get(name);
    if (local) return local;
    for (const statement of syntax.get(path)?.ast.statements ?? []) {
      if (!ts.isExportDeclaration(statement) || statement.isTypeOnly || !statement.moduleSpecifier || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      const next = resolve(path, statement.moduleSpecifier.text);
      if (!next) continue;
      if (statement.exportClause && ts.isNamedExports(statement.exportClause)) {
        const binding = statement.exportClause.elements.find((element) => !element.isTypeOnly && element.name.text === name);
        if (binding) return exported(next, (binding.propertyName ?? binding.name).text, seen);
      } else if (!statement.exportClause && name !== "default") {
        const record = exported(next, name, seen);
        if (record) return record;
      }
    }
    return undefined;
  }

  let useCount = 0;
  for (const { file, ast, imports } of syntax.values()) {
    if (useCount >= 6000) break;
    walk(ast, (node) => {
      if (useCount >= 6000 || !ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return;
      const name = node.tagName.getText(ast);
      const [binding, member] = name.split(".");
      const spec = imports.get(binding);
      const module = spec && resolve(file.relativePath, spec.specifier);
      let record = module && spec ? exported(module, spec.imported === "*" ? member ?? "default" : spec.imported)
        : records.get(`${file.relativePath}#${name}`);
      const line = nodeLine(ast, node);
      if (!record) {
        const packageName = spec?.specifier.split("/").slice(0, spec.specifier.startsWith("@") ? 2 : 1).join("/");
        const kind: ComponentKind = native.has(name) ? "native"
          : packageName && !module && dependencies.has(packageName) ? "third-party" : "unknown";
        const id = `${file.relativePath}#${kind}:${name}`;
        record = records.get(id);
        if (!record) {
          if (records.size >= 1000 || name.length > 120) return;
          record = {
            ...sourceOf(file, "typescript-ast", kind === "unknown" ? "low" : "high", line),
            id, name, kind, props: [], variants: [], dependencies: spec ? [spec.specifier] : [],
            usageCount: 0, usages: [], styleSummary: [],
          };
          records.set(id, record);
        }
      }
      record.usageCount++;
      useCount++;
      if (record.usages.length >= 200) return;
      const paths = [...associated.get(file.relativePath) ?? []].slice(0, 30);
      record.usages.push({
        ...sourceOf(file, "typescript-ast", record.kind === "unknown" ? "low" : paths.length && (paths.length > 1 || !directRoutes.has(file.relativePath)) ? "medium" : "high", line),
        routes: paths,
      });
    });
  }

  return [...records.values()].sort((a, b) => a.name.localeCompare(b.name) || a.relativePath.localeCompare(b.relativePath));
}
