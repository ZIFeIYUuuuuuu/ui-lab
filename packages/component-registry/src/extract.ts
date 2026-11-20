import ts from "typescript";
import type { ComponentProp, Variant } from "./schema.ts";

function propertyName(name?: ts.PropertyName) {
  return name && (ts.isIdentifier(name) || ts.isStringLiteralLike(name) || ts.isNumericLiteral(name)) ? name.text : undefined;
}

function walk(root: ts.Node, visit: (node: ts.Node) => void) {
  const pending = [root];
  while (pending.length) {
    const node = pending.pop()!;
    visit(node);
    const children: ts.Node[] = [];
    node.forEachChild((child) => { children.push(child); });
    pending.push(...children.reverse());
  }
}

function exported(node: ts.Node) {
  return ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword);
}

function propMembers(members: ts.NodeArray<ts.TypeElement>, owner: string, source: ts.SourceFile) {
  return members.flatMap((member): ComponentProp[] => {
    if (!ts.isPropertySignature(member)) return [];
    const name = propertyName(member.name);
    if (!name) return [];
    return [{ name, declaredIn: owner, required: !member.questionToken, type: member.type?.getText(source).replace(/\s+/g, " ").slice(0, 160) ?? "unknown" }];
  });
}

function inlineType(type: ts.TypeNode | undefined, owner: string, source: ts.SourceFile): ComponentProp[] {
  if (!type) return [];
  if (ts.isTypeLiteralNode(type)) return propMembers(type.members, owner, source);
  if (ts.isIntersectionTypeNode(type)) return type.types.flatMap((part) => inlineType(part, owner, source));
  return [];
}

function objectEntry(object: ts.ObjectLiteralExpression, name: string) {
  for (const item of object.properties) {
    if (ts.isPropertyAssignment(item) && propertyName(item.name) === name) return item.initializer;
  }
}

export function extractDeclarations(path: string, content: string) {
  const source = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);
  const exports = new Set<string>();
  const imports = new Set<string>();
  const variantFactories = new Set<string>();
  const props: ComponentProp[] = [];
  const variants: Variant[] = [];
  const assetReferences = new Set<string>();
  let hasDynamicImport = false;

  for (const node of source.statements) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
      && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      imports.add(node.moduleSpecifier.text);
    }
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)
      && node.moduleSpecifier.text === "class-variance-authority") {
      const bindings = node.importClause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) {
        for (const binding of bindings.elements) {
          if ((binding.propertyName ?? binding.name).text === "cva") variantFactories.add(binding.name.text);
        }
      }
    }
    if (ts.isExportDeclaration(node)) {
      if (node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const item of node.exportClause.elements) exports.add(item.name.text);
      } else if (node.exportClause && ts.isNamespaceExport(node.exportClause)) {
        exports.add(node.exportClause.name.text);
      }
    }
    if (ts.isExportAssignment(node)) exports.add("default");
    if (exported(node)) {
      if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)
        || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && node.name) exports.add(node.name.text);
      if (ts.isVariableStatement(node)) {
        for (const declaration of node.declarationList.declarations) {
          if (ts.isIdentifier(declaration.name)) exports.add(declaration.name.text);
        }
      }
    }
  }

  walk(source, (node) => {
    if (ts.isStringLiteralLike(node) && /^(?:data:image\/)|\burl\s*\(|\.(?:png|jpe?g|webp|avif|gif|svg|woff2?|mp4)(?:[?#].*)?$/i.test(node.text)) {
      assetReferences.add(node.text);
    }

    if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword
      || (ts.isIdentifier(node.expression) && node.expression.text === "require"))) {
      const argument = node.arguments[0];
      if (argument && ts.isStringLiteralLike(argument)) imports.add(argument.text);
      else hasDynamicImport = true;
    }

    if (ts.isInterfaceDeclaration(node) && /Props$/.test(node.name.text)) {
      props.push(...propMembers(node.members, node.name.text, source));
    } else if (ts.isTypeAliasDeclaration(node) && /Props$/.test(node.name.text)) {
      props.push(...inlineType(node.type, node.name.text, source));
    } else if (ts.isFunctionDeclaration(node) && node.name && exports.has(node.name.text)) {
      props.push(...inlineType(node.parameters[0]?.type, node.name.text, source));
    }

    if (!ts.isVariableDeclaration(node) || !ts.isIdentifier(node.name) || !node.initializer
      || !ts.isCallExpression(node.initializer) || !ts.isIdentifier(node.initializer.expression)
      || !variantFactories.has(node.initializer.expression.text)) return;
    const config = node.initializer.arguments[1];
    if (!config || !ts.isObjectLiteralExpression(config)) return;
    const options = objectEntry(config, "variants");
    if (!options || !ts.isObjectLiteralExpression(options)) return;
    for (const item of options.properties) {
      if (!ts.isPropertyAssignment(item) || !ts.isObjectLiteralExpression(item.initializer)) continue;
      const name = propertyName(item.name);
      if (!name) continue;
      const keys = item.initializer.properties.flatMap((option) => propertyName(option.name) ?? []);
      if (keys.length) variants.push({ name, declaredIn: node.name.text, options: keys });
    }
  });

  return { exports: [...exports].sort(), imports: [...imports].sort(), props, variants, assetReferences: [...assetReferences], hasDynamicImport };
}
