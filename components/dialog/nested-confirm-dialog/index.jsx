import React, { useState } from "react";
import * as D from "@radix-ui/react-dialog";
export default function PublishSettings({
  defaultOpen = false,
  name,
  onSave,
  onDelete,
}) {
  const [open, setOpen] = useState(defaultOpen),
    [confirm, setConfirm] = useState(false),
    [draft, setDraft] = useState(name);
  return (
    <D.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(name);
        setOpen(next);
      }}
    >
      <D.Trigger>发布设置 ↗</D.Trigger>
      <D.Portal>
        <D.Overlay className="veil" />
        <D.Content
          aria-describedby={undefined}
          className="dialog panel"
          data-behind={confirm}
        >
          <D.Title>发布设置</D.Title>
          <label>
            项目名称
            <input value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
          <footer>
            <D.Root open={confirm} onOpenChange={setConfirm}>
              <D.Trigger>删除项目</D.Trigger>
              <D.Portal>
                <D.Overlay className="veil secondary" />
                <D.Content className="dialog panel">
                  <D.Title>删除这个项目？</D.Title>
                  <D.Description>「{draft}」将从作品目录中移除。</D.Description>
                  <footer>
                    <D.Close>取消</D.Close>
                    <button
                      className="solid"
                      onClick={() => {
                        setConfirm(false);
                        setOpen(false);
                        onDelete?.();
                      }}
                    >
                      确认删除
                    </button>
                  </footer>
                </D.Content>
              </D.Portal>
            </D.Root>
            <button
              className="solid"
              disabled={!draft.trim()}
              onClick={() => {
                onSave?.(draft.trim());
                setOpen(false);
              }}
            >
              保存设置
            </button>
          </footer>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
