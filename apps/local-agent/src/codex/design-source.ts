import type { ComponentRecord } from "@ui-lab/contracts";
import ts from "typescript";
import { readSource, type AuthorizedRoot } from "../scanner/files.ts";
import { parseSyntax, walk } from "../scanner/syntax.ts";

export async function inspectDesignSource(root: AuthorizedRoot, selection: ComponentRecord, signal: AbortSignal) {
  const file = await readSource(root, selection.relativePath, signal);
  if (!file || file.hash !== selection.contentHash) throw new Error("组件自扫描后已更改，请重新扫描。");
  const syntax = parseSyntax(new Map([[file.relativePath, file]])).get(file.relativePath);
  if (!syntax) throw new Error("无法读取选中组件的 JSX 结构。");
  const { ast } = syntax;
  const candidates: ts.Node[] = [];
  walk(ast, (node) => {
    if (!(ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node) || ts.isClassDeclaration(node))
      || !node.name || !ts.isIdentifier(node.name) || node.name.text !== selection.name) return;
    candidates.push(node);
  });
  const declaration = candidates.find((node) => ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1 === selection.line)
    ?? (candidates.length === 1 ? candidates[0] : undefined);
  if (!declaration) throw new Error("扫描记录无法定位选中组件，请重新扫描。");

  const jsx: Array<{ tag: string; parent: string | null; line: number; flags: string[] }> = [];
  const safeAttributes = new Set(["href", "onClick", "onKeyDown", "onPointerDown", "onPointerMove",
    "onPointerUp", "onTouchStart", "onScroll", "onOpenChange", "role", "tabIndex", "disabled", "className", "asChild"]);
  walk(declaration, (node) => {
    if (!(ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) || jsx.length >= 140) return;
    const tag = node.tagName.getText(ast);
    if (!/^[\w.:-]{1,64}$/u.test(tag)) return;
    let parent: ts.Node | undefined = node.parent;
    if (ts.isJsxElement(parent) && parent.openingElement === node) parent = parent.parent;
    while (parent && parent !== declaration && !ts.isJsxElement(parent)) parent = parent.parent;
    const parentTag = parent && ts.isJsxElement(parent) ? parent.openingElement.tagName.getText(ast) : null;
    const flags = node.attributes.properties.flatMap((part) =>
      ts.isJsxAttribute(part) && safeAttributes.has(part.name.getText(ast)) ? [part.name.getText(ast)] : []);
    jsx.push({ tag, parent: parentTag, flags, line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1 });
  });
  const localUses: Array<{ line: number; childTags: string[] }> = [];
  walk(ast, (node) => {
    if (!ts.isJsxElement(node) || node.openingElement.tagName.getText(ast) !== selection.name || localUses.length >= 8) return;
    const childTags = new Set<string>();
    walk(node, (child) => {
      if (child === node.openingElement || !(ts.isJsxOpeningElement(child) || ts.isJsxSelfClosingElement(child))) return;
      const tag = child.tagName.getText(ast);
      if (/^[\w.:-]{1,64}$/u.test(tag) && childTags.size < 16) childTags.add(tag);
    });
    localUses.push({ line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1, childTags: [...childTags] });
  });
  return { name: selection.name, relativePath: file.relativePath, line: selection.line, contentHash: file.hash,
    clientDirective: ast.statements.some((node) => ts.isExpressionStatement(node) && ts.isStringLiteral(node.expression)
      && node.expression.text === "use client"), jsx, localUses, truncated: jsx.length === 140 };
}
