import React, { useCallback, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import "./styles.css";

export default function OriginAwareModal({
  triggers,
  title,
  description,
  children,
  closeLabel = "关闭",
}) {
  const [open, setOpen] = useState(false);
  const source = useRef(null);
  const point = useRef(null);

  function recordOrigin(event) {
    const button = event.currentTarget;
    const bounds = button.getBoundingClientRect();
    source.current = button;
    point.current =
      event.detail > 0
        ? { x: event.clientX, y: event.clientY }
        : {
            x: bounds.left + bounds.width / 2,
            y: bounds.top + bounds.height / 2,
          };
  }

  const placeOrigin = useCallback((node) => {
    if (!node || !point.current || node.hasAttribute("data-positioned")) return;
    // Measure the centered box before enabling its scale animation.
    const box = node.getBoundingClientRect();
    node.style.transformOrigin = `${point.current.x - box.left}px ${point.current.y - box.top}px`;
    node.dataset.positioned = "";
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      {triggers.map(({ id, label, className }) => (
        <Dialog.Trigger asChild key={id}>
          <button
            type="button"
            className={`oa-trigger ${className ?? ""}`}
            onClick={recordOrigin}
          >
            {label}
          </button>
        </Dialog.Trigger>
      ))}
      <Dialog.Portal>
        <Dialog.Overlay className="oa-overlay" />
        <Dialog.Content
          className="oa-dialog"
          ref={placeOrigin}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            source.current?.focus({ preventScroll: true });
          }}
        >
          <Dialog.Title className="oa-title">{title}</Dialog.Title>
          <Dialog.Description className="oa-description">
            {description}
          </Dialog.Description>
          {children}
          <Dialog.Close className="oa-close">{closeLabel}</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
