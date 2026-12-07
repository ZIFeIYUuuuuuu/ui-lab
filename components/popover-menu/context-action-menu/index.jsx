import React, { useState, useRef } from "react";
import * as M from "@radix-ui/react-menubar";
export default function ContextMenu({
  defaultOpen = false,
  onAction,
  children,
}) {
  const [menu, setMenu] = useState(defaultOpen ? "actions" : ""),
    [point, setPoint] = useState(null);
  const trigger = useRef(null);
  const action = (label, key) => (
    <M.Item onSelect={() => onAction?.(label)}>
      {label}
      <kbd>{key}</kbd>
    </M.Item>
  );
  return (
    <section
      className="canvas"
      onKeyDownCapture={event => {
        if (!menu || event.altKey || event.metaKey || event.ctrlKey) return;
        const label = {d:"复制作品",p:"置顶",f:"收藏夹",a:"归档"}[event.key.toLowerCase()];
        if (label) {
          event.preventDefault();
          event.stopPropagation();
          onAction?.(label);
          setMenu("");
          trigger.current?.focus();
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        setPoint({ left: e.clientX, top: e.clientY });
        setMenu("actions");
      }}
    >
      {children}
      <M.Root value={menu} onValueChange={setMenu}>
        <M.Menu value="actions">
          <M.Trigger
            ref={trigger}
            onPointerDownCapture={() => setPoint(null)}
            style={
              point && menu
                ? {
                    position: "fixed",
                    ...point,
                    width: 1,
                    height: 1,
                    padding: 0,
                    overflow: "hidden",
                    opacity: 0,
                  }
                : undefined
            }
          >
            作品操作 ···
          </M.Trigger>
          <M.Portal>
            <M.Content
              className="menu panel"
              collisionPadding={8}
              align="start"
              sideOffset={4}
            >
              {action("复制作品", "D")}
              <M.Sub>
                <M.SubTrigger>
                  移动到<kbd>›</kbd>
                </M.SubTrigger>
                <M.Portal>
                  <M.SubContent className="menu panel" collisionPadding={8}>
                    {action("收藏夹", "F")}
                    {action("归档", "A")}
                  </M.SubContent>
                </M.Portal>
              </M.Sub>
              <M.Separator />
              {action("置顶", "P")}
            </M.Content>
          </M.Portal>
        </M.Menu>
      </M.Root>
    </section>
  );
}
