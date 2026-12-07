import React, { useLayoutEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import './styles.css';

// Each field has a key, label and options of shape { value, label }.
// An absent key means unrestricted. Only Apply publishes the draft.
export function NestedFilterDrawer({ trigger, fields, value, onApply, title = '筛选' }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({});
  const [activeKey, setActiveKey] = useState(null);
  const [detailKey, setDetailKey] = useState(null);
  const active = fields.find(field => field.key === activeKey);
  const detail = fields.find(field => field.key === detailKey);
  const panel = useRef(null);
  const gesture = useRef(null);
  const back = useRef(null);
  const previousField = useRef(null);
  const rows = useRef(new Map());
  const y = useMotionValue(0);
  const reduced = useReducedMotion();

  function changeOpen(next) {
    if (next) {
      y.jump(0);
      setDraft({ ...value });
      setActiveKey(null);
      setDetailKey(null);
      previousField.current = null;
    }
    gesture.current = null;
    setOpen(next);
  }

  useLayoutEffect(() => {
    if (!open) return;
    if (activeKey !== null) back.current?.focus();
    else rows.current.get(previousField.current)?.focus();
    previousField.current = activeKey;
  }, [activeKey, open]);

  function start(event) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    y.stop();
    gesture.current = { id: event.pointerId, origin: event.clientY - y.get() };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finish(event) {
    if (gesture.current?.id !== event.pointerId) return;
    const released = event.type === 'pointerup';
    const distance = released ? Math.max(0, event.clientY - gesture.current.origin) : 0;
    gesture.current = null;
    if (released && distance > Math.min(144, panel.current.offsetHeight * 0.28)) {
      changeOpen(false);
    } else if (reduced) y.jump(0);
    else animate(y, 0, { type: 'spring', stiffness: 480, damping: 32 });
  }

  function select(next) {
    const update = { ...draft };
    if (next === undefined) delete update[activeKey];
    else update[activeKey] = next;
    setDraft(update);
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="nf-veil" />
        <Dialog.Content className="nf-frame" aria-describedby={undefined}>
          <motion.div className="nf-panel" ref={panel} style={{ y }}>
            <div className="nf-grip" aria-hidden="true" onPointerDown={start}
              onPointerMove={event => {
                if (gesture.current?.id === event.pointerId) y.set(Math.max(0, event.clientY - gesture.current.origin));
              }} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}><i /></div>
            <header className="nf-head">
              {active && <button type="button" ref={back} aria-label="返回筛选列表" onClick={() => setActiveKey(null)}>‹</button>}
              <Dialog.Title>{active?.label ?? title}</Dialog.Title>
              <Dialog.Close className="nf-cancel">取消</Dialog.Close>
            </header>
            <div className="nf-window">
              <div className="nf-track" data-detail={Boolean(active)}>
                <div className="nf-list" inert={!!active}>
                  {fields.map(field => (
                    <button className="nf-row" type="button" key={field.key}
                      ref={node => { if (node) rows.current.set(field.key, node); else rows.current.delete(field.key); }}
                      onClick={() => { setDetailKey(field.key); setActiveKey(field.key); }}>
                      {field.label}<small>{field.options.find(option => option.value === draft[field.key])?.label ?? '不限'}</small>
                      <span aria-hidden="true">›</span>
                    </button>
                  ))}
                </div>
                <div className="nf-list" key={detailKey} inert={!active}>
                  {detail && [{ label: '不限', value: undefined }, ...detail.options].map(option => (
                    <button type="button" className="nf-row" key={JSON.stringify([option.value])}
                      aria-pressed={draft[detailKey] === option.value} onClick={() => select(option.value)}>
                      {option.label}<span aria-hidden="true">{draft[detailKey] === option.value ? '✓' : ''}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <footer className="nf-foot">
              <button type="button" onClick={() => setDraft({})}>重置</button>
              <button type="button" onClick={() => { onApply({ ...draft }); changeOpen(false); }}>应用</button>
            </footer>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
