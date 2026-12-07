import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import "./styles.css";
export default function ProjectEditor({ preview = false, onSave }) {
  const [open, setOpen] = useState(preview),
    [narrow, setNarrow] = useState(false),
    [name, setName] = useState("组件规范"),
    [draft, setDraft] = useState(name);
  const mode = (
    <button aria-pressed={narrow} onClick={() => setNarrow(!narrow)}>
      {narrow ? "桌面视口" : "窄屏视口"}
    </button>
  );
  return (
    <article className="command">
      <small>Workspace / 项目设置</small>
      {mode}
      <h2>{name}</h2>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <button>编辑项目</button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="cmd-overlay" />
          <Dialog.Content
            className={"command cmd-panel " + (narrow ? "sheet" : "")}
          >
            <aside>{mode}</aside>
            <Dialog.Title>编辑项目</Dialog.Title>
            <Dialog.Description>更新工作区中的项目名称。</Dialog.Description>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) {
                  setName(draft.trim());
                  onSave?.(draft.trim());
                  setOpen(false);
                }
              }}
            >
              <label>
                项目名{" "}
                <input
                  required
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
              </label>
              <footer>
                <Dialog.Close asChild>
                  <button type="button">关闭</button>
                </Dialog.Close>{" "}
                <button>保存</button>
              </footer>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </article>
  );
}
