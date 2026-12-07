import React, { useCallback, useId, useState } from 'react';
import { Toaster, toast } from 'sonner';
import './styles.css';

// Mount the returned viewport once and call notify after committing an operation.
// Use a unique operationId for each reversible change, even on the same record.
export function useStackedUndoToast() {
  const queueId = useId();
  const notify = useCallback(({ operationId, title, description, undo }) => {
    const id = JSON.stringify([queueId, operationId]);
    let undone = false;
    return toast(title, {
      id, toasterId: queueId, description,
      action: {
        label: '撤销',
        onClick: () => {
          if (undone) return;
          undone = true;
          undo(operationId);
        },
      },
    });
  }, [queueId]);
  return { notify, queueId };
}

export function StackedUndoToast({ queueId, duration = 12000 }) {
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const expanded = focused || hovered;
  return (
    <div onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <Toaster id={queueId} className="sut-queue" position="bottom-right"
        expand={expanded} visibleToasts={expanded ? Infinity : 3} gap={10}
        duration={focused ? Infinity : duration} closeButton
        containerAriaLabel="操作通知" toastOptions={{ className: 'sut-card', closeButtonAriaLabel: '关闭通知' }} />
    </div>
  );
}
