import { Extension } from "@tiptap/react";
import { closeHistory } from "@tiptap/pm/history";
import { TextSelection } from "@tiptap/pm/state";
import { Type, Heading1, Heading2, Heading3, List, ListOrdered, TextQuote, CodeXml } from "lucide-react";

export const choices = [
  ["paragraph", "Text", Type],
  ["heading1", "Heading 1", Heading1],
  ["heading2", "Heading 2", Heading2],
  ["heading3", "Heading 3", Heading3],
  ["bulletList", "Bullet List", List],
  ["orderedList", "Numbered List", ListOrdered],
  ["blockquote", "Blockquote", TextQuote],
  ["codeBlock", "Code Block", CodeXml],
];
export const inks = [
  ["Default", "#202125"],
  ["Gray", "#777980"],
  ["Brown", "#a15130"],
  ["Orange", "#d45500"],
  ["Yellow", "#ac7600"],
  ["Green", "#197f42"],
  ["Blue", "#1476c0"],
  ["Purple", "#8746bf"],
  ["Pink", "#cc297a"],
  ["Red", "#dc323c"],
];
export const blockInk = Extension.create({
  name: "blockInk",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading", "bulletList", "orderedList", "blockquote", "codeBlock"],
        attributes: {
          ink: {
            default: null,
            parseHTML: (element) =>
              inks.some(([name]) => name === element.dataset.ink) ? element.dataset.ink : null,
            renderHTML: (attrs) => {
              const ink = inks.find(([name]) => name === attrs.ink);
              return ink ? { "data-ink": ink[0], style: "color:" + ink[1] } : {};
            },
          },
        },
      },
    ];
  },
});

export function readBlocks(editor) {
  const result = [];
  if (!editor || editor.isDestroyed) return result;
  editor.state.doc.forEach((node, position, index) => {
    const element = editor.view.nodeDOM(position);
    if (element?.nodeType === 1)
      result.push({ node, position, index, element, box: element.getBoundingClientRect() });
  });
  return result;
}

export function slashAt(editor) {
  const { selection } = editor.state;
  const cursor = selection.$from;
  if (!selection.empty || !cursor.parent.isTextblock || cursor.parent.type.name === "codeBlock")
    return null;
  const prefix = cursor.parent.textBetween(0, cursor.parentOffset, " ", " ");
  const match = /(?:^|\s)\/([^/\s]*)$/.exec(prefix);
  if (!match) return null;
  return {
    kind: "slash",
    index: cursor.index(0),
    query: match[1],
    start: cursor.pos - match[1].length - 1,
    end: cursor.pos,
  };
}

export function applyBlock(editor, menu, type) {
  const entry = readBlocks(editor)[menu.index];
  if (!entry) return;
  const range = menu.kind === "slash" ? { from: menu.start, to: menu.end } : null;
  editor.view.focus();
  const action = editor.chain().command(({ tr }) => {
    closeHistory(tr);
    return true;
  });
  if (range) action.deleteRange(range);
  else
    action.setTextSelection({ from: entry.position + 1, to: entry.position + entry.node.nodeSize - 1 });
  action.clearNodes();
  if (type.startsWith("heading")) action.setHeading({ level: Number(type.at(-1)) });
  if (type === "paragraph") action.setParagraph();
  if (type === "bulletList") action.toggleBulletList();
  if (type === "orderedList") action.toggleOrderedList();
  if (type === "blockquote") action.setBlockquote();
  if (type === "codeBlock") action.setCodeBlock();
  action.run();
}

export function changeDocument(editor, index, operation, value) {
  const blocks = readBlocks(editor);
  const entry = blocks[index];
  if (!entry) return index;
  const { node, position } = entry;
  if (operation === "insert") editor.view.focus();
  const { schema, doc } = editor.state;
  const end = position + node.nodeSize;
  const transaction = closeHistory(editor.state.tr);
  let destination = index;
  if (operation === "insert") {
    const paragraph = schema.nodes.paragraph.create(null, schema.text("/"));
    transaction.insert(end, paragraph);
    transaction.setSelection(TextSelection.create(transaction.doc, end + 2)).scrollIntoView();
    destination = index + 1;
  } else if (operation === "duplicate") {
    transaction.insert(end, node);
    destination = index + 1;
  } else if (operation === "delete") {
    transaction.delete(position, end);
    destination = Math.max(0, Math.min(index, blocks.length - 2));
  } else if (operation === "color") {
    transaction.setNodeMarkup(position, undefined, {
      ...node.attrs,
      ink: value === "Default" ? null : value,
    });
  } else if (operation === "move") {
    if (value === index || value === index + 1) return index;
    const before = blocks[value]?.position ?? doc.content.size;
    const offset = before - (before > position ? node.nodeSize : 0);
    transaction.delete(position, end).insert(offset, node);
    destination = value > index ? value - 1 : value;
  }
  editor.view.dispatch(transaction);
  return destination;
}
