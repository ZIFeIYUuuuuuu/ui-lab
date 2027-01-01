import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Plus,
  GripVertical,
  PaintBucket,
  LetterText,
  Copy,
  Clipboard,
  Trash2,
  CaseSensitive,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { choices, inks, blockInk, readBlocks, slashAt, applyBlock, changeDocument } from "./blocks";
import "./style.css";

const opening =
  "<h1>Design notes</h1><p>Drag a paragraph by its handle, or open the menu to change its style.</p><h2>Try a command</h2><p>Start a line with <code>/</code> and type <strong>head</strong> to choose a heading.</p><ul><li><p>Move a block above the title.</p></li><li><p>Turn a note into a quote.</p></li></ul><p></p>";
const rootActions = [
  ["color", "Color", PaintBucket],
  ["transform", "Turn Into", LetterText],
  ["duplicate", "Duplicate node", Copy, "⌘D"],
  ["copy", "Copy to clipboard", Clipboard],
  ["delete", "Delete", Trash2, "Del"],
];
const colors = inks.map(([label, color]) => [label, label + " text", CaseSensitive, "", color]);
const minMax = (value, min, max) => Math.max(min, Math.min(max, value));

function commandLabel(node) {
  const kind = node.type.name === "heading" ? "heading" + node.attrs.level : node.type.name;
  return choices.find(([code]) => code === kind)?.[1] || "Block";
}

function Options({ title, rows, marked, onPick, onPoint, back, kind, locked }) {
  const list = useRef(null);
  useLayoutEffect(() => {
    const area = list.current;
    const selected = area?.querySelector('[data-current="true"]');
    if (!selected) return;
    const box = selected.getBoundingClientRect(),
      bounds = area.getBoundingClientRect();
    if (box.top < bounds.top) area.scrollTop += box.top - bounds.top - 4;
    else if (box.bottom > bounds.bottom) area.scrollTop += box.bottom - bounds.bottom + 4;
  }, [marked]);
  return (
    <div ref={list} className={"paper-options " + kind} role="menu" aria-label={title}>
      <header>
        {back && (
          <button onClick={back} aria-label="Back to actions">
            <ChevronLeft size={15} />
          </button>
        )}
        {title}
      </header>
      {rows.map(([code, label, Icon, key, color], index) => {
        const nested = code === "color" || code === "transform";
        return (
          <button
            type="button"
            key={code}
            role="menuitem"
            aria-label={label}
            aria-haspopup={nested ? "menu" : undefined}
            className={code === "duplicate" || code === "delete" ? "rule" : ""}
            data-current={marked === index}
            data-expanded={locked === code}
            onPointerMove={() => onPoint(index, code)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onPick(code)}
          >
            <Icon size={16} style={{ color }} />
            <span>{label}</span>
            {nested ? <ChevronRight size={14} /> : key ? <kbd>{key}</kbd> : null}
          </button>
        );
      })}
    </div>
  );
}

export default function BlockEditor({ initialContent = opening, onChange }) {
  const [active, setActive] = useState(1);
  const [menu, setMenu] = useState(null);
  const [section, setSection] = useState(null);
  const [marked, setMarked] = useState(0);
  const [notice, setNotice] = useState("");
  const [drag, setDrag] = useState(null);
  const [ready, setReady] = useState(false);
  const [layout, measure] = useState(0);
  const surface = useRef(null);
  const gesture = useRef(null);
  const muted = useRef(null);
  const updateBox = useCallback(() => measure((current) => current + 1), []);
  function dismiss() {
    if (menu?.kind === "slash") muted.current = menu.start;
    setMenu(null);
    setSection(null);
    setMarked(0);
  }
  function sync(instance) {
    const found = slashAt(instance);
    if (!found) muted.current = null;
    if (found && found.start !== muted.current) {
      setMenu(found);
      setSection(null);
      setMarked(0);
    } else setMenu((current) => (current?.kind === "slash" ? null : current));
    if (instance.isFocused) setActive(instance.state.selection.$from.index(0));
    updateBox();
  }
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: false }), blockInk],
    content: initialContent,
    editorProps: {
      attributes: {
        "aria-label": "Document",
        role: "textbox",
        "aria-multiline": "true",
        spellcheck: "false",
      },
    },
    onCreate() {
      setReady(true);
    },
    onUpdate({ editor: instance }) {
      sync(instance);
      onChange?.(instance.getJSON());
    },
    onSelectionUpdate({ editor: instance }) {
      sync(instance);
    },
  });
  useEffect(() => {
    if (!ready) return;
    const observer = new ResizeObserver(updateBox);
    observer.observe(editor.view.dom);
    window.addEventListener("resize", updateBox);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateBox);
    };
  }, [editor, ready, updateBox]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 1700);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (!menu) return;
    const outside = (event) => {
      if (event.target.closest(".paper-options,.paper-grip")) return;
      dismiss();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [menu]);
  const blocks = ready ? readBlocks(editor) : [];
  const current = blocks[menu?.index ?? active] || blocks[0];
  const slash = menu?.kind === "slash";
  const options = slash
    ? choices.filter(([, name]) => name.toLowerCase().includes(menu.query.toLowerCase()))
    : rootActions;
  const secondary = section === "color" ? colors : section === "transform" ? choices : null;
  const rows = secondary || options;
  const compact = innerWidth < 590;
  const showMenu = Boolean(current && menu && rows.length);
  const handle = current?.box;
  const caret =
    slash && ready && menu.start <= editor.state.doc.content.size
      ? editor.view.coordsAtPos(menu.start)
      : null;
  const left = handle
    ? minMax(caret?.left ?? handle.left - 12, 6, innerWidth - (secondary && !compact ? 498 : 254) - 8)
    : 0;
  const top = handle
    ? minMax(
        caret ? caret.bottom + 6 : handle.top - 4,
        7,
        innerHeight -
          Math.min(innerHeight - 14, 52 + rows.length * 33 + (!slash && !section ? 24 : 0)) -
          7,
      )
    : 0;
  useLayoutEffect(() => {
    if (!ready) return;
    const element = current?.element;
    if (!element || (!drag && !showMenu) || slash) return;
    element.dataset.activeBlock = "true";
    return () => {
      delete element.dataset.activeBlock;
    };
  }, [current?.element, ready, showMenu, drag, slash, layout]);

  function open(index) {
    if (menu?.kind === "block" && menu.index === index) {
      dismiss();
      return;
    }
    setMenu({ kind: "block", index });
    setSection(null);
    setMarked(0);
  }
  function operate(index, action, value) {
    dismiss();
    const next = changeDocument(editor, index, action, value);
    setActive(next);
    updateBox();
  }
  function enterSection(code) {
    setSection(code);
    setMarked(0);
  }
  async function pick(code, branch = section) {
    if (!current) return;
    if (code === "color" || code === "transform") {
      enterSection(code);
      return;
    }
    if (slash || branch === "transform") {
      const location = menu;
      dismiss();
      applyBlock(editor, location, code);
    } else if (branch === "color") operate(current.index, "color", code);
    else if (code === "copy") {
      dismiss();
      try {
        await navigator.clipboard.writeText(current.node.textContent);
        setNotice("Copied");
      } catch {
        setNotice("Clipboard unavailable");
      }
    } else operate(current.index, code);
  }
  function move(event) {
    const start = gesture.current;
    if (!start) {
      if (menu || event.pointerType === "touch") return;
      const block = blocks.find((entry) => entry.element.contains(event.target));
      if (block) setActive(block.index);
      return;
    }
    if (
      start.pointer !== event.pointerId ||
      (Math.hypot(event.clientX - start.left, event.clientY - start.top) < 4 && !start.moved)
    )
      return;
    start.moved = true;
    const boundary = blocks.findIndex((entry) => event.clientY < entry.box.top + entry.box.height / 2);
    const target = boundary < 0 ? blocks.length : boundary;
    start.target = target;
    const bottom = blocks.at(-1).box.bottom;
    setDrag({
      target,
      y: blocks[target]?.box.top ?? bottom + 5,
      left: event.clientX + 10,
      top: event.clientY - 10,
    });
  }
  function release(event, cancel = false) {
    const start = gesture.current;
    if (!start || start.pointer !== event.pointerId) return;
    gesture.current = null;
    setDrag(null);
    if (cancel) return;
    if (start.moved) operate(start.index, "move", start.target);
    else open(start.index);
  }
  function keyboard(event) {
    if (!current || event.nativeEvent.isComposing) return;
    const key = event.key;
    const handled = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    if (key === "Escape" && gesture.current) {
      handled();
      gesture.current = null;
      setDrag(null);
      return;
    }
    if ((event.metaKey || event.ctrlKey) && key.toLowerCase() === "d") {
      handled();
      operate(current.index, "duplicate");
      return;
    }
    if (!showMenu) return;
    if (key === "Escape" || (key === "ArrowLeft" && section)) {
      handled();
      if (section) enterSection(null);
      else dismiss();
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      handled();
      setMarked((value) => (value + (key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length);
    } else if (
      key === "Enter" ||
      (key === "ArrowRight" && ["transform", "color"].includes(rows[marked]?.[0]))
    ) {
      handled();
      if (rows[marked]) pick(rows[marked][0]);
    } else if (key === "Tab") dismiss();
  }
  return (
    <section
      ref={surface}
      className="paper"
      onScroll={updateBox}
      onKeyDownCapture={keyboard}
      onPointerMove={move}
      onPointerUp={(event) => release(event)}
      onPointerCancel={(event) => release(event, true)}
      onLostPointerCapture={(event) => release(event, true)}
    >
      <EditorContent editor={editor} className="paper-content" />
      {current && handle.bottom > 0 && handle.top < innerHeight && (
        <div className="paper-grip" style={{ top: Math.max(0, handle.top - 3), left: handle.left - 52 }}>
          <button
            type="button"
            aria-label="Insert block"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => operate(current.index, "insert")}
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            aria-label="Block actions"
            aria-expanded={menu?.kind === "block"}
            aria-haspopup="menu"
            onClick={(event) => {
              if (event.detail === 0) open(current.index);
            }}
            onPointerDown={(event) => {
              if (event.button !== 0 || gesture.current) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              gesture.current = {
                index: current.index,
                left: event.clientX,
                top: event.clientY,
                pointer: event.pointerId,
              };
            }}
            onKeyDown={(event) => {
              if (event.altKey && ["ArrowUp", "ArrowDown"].includes(event.key)) {
                event.preventDefault();
                operate(
                  current.index,
                  "move",
                  minMax(current.index + (event.key === "ArrowUp" ? -1 : 2), 0, blocks.length),
                );
              }
            }}
          >
            <GripVertical size={16} />
          </button>
        </div>
      )}
      {drag && current && (
        <>
          <div
            className="paper-drop"
            style={{ top: drag.y - 3, left: handle.left, width: handle.width }}
          />
          <div className="paper-ghost" style={{ top: drag.top, left: drag.left, width: handle.width }}>
            {current.node.textContent}
          </div>
        </>
      )}
      {showMenu && (
        <div
          className="paper-popover"
          style={{ left, top, "--menu-space": Math.max(1, innerHeight - top - 7) + "px" }}
        >
          {(!compact || !secondary) && (
            <Options
              title={slash ? "Style" : commandLabel(current.node)}
              rows={options}
              kind={slash ? "slash" : "context"}
              marked={section ? -1 : marked}
              locked={section}
              onPick={(code) => pick(code, null)}
              onPoint={(index, code) => {
                if (!compact && ["transform", "color"].includes(code)) enterSection(code);
                else {
                  setSection(null);
                  setMarked(index);
                }
              }}
            />
          )}
          {secondary && (
            <Options
              title={section === "color" ? "Text color" : "Turn into"}
              kind="secondary"
              marked={marked}
              rows={secondary}
              onPoint={(index) => setMarked(index)}
              onPick={(code) => pick(code)}
              back={compact ? () => enterSection(null) : null}
            />
          )}
        </div>
      )}
      {notice && <output className="paper-notice">{notice}</output>}
    </section>
  );
}
