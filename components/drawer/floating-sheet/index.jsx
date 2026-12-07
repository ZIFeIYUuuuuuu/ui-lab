import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, useReducedMotion } from 'motion/react';
import './styles.css';

export function FloatingSheet({ trigger, title, description, children, footer, open, onOpenChange }) {
  const reduced = useReducedMotion();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fs-veil" />
        <Dialog.Content className="fs-frame" {...(!description && { 'aria-describedby': undefined })}>
          <motion.div className="fs-surface"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.16 }}>
            <header className="fs-heading">
              <div><Dialog.Title>{title}</Dialog.Title>
                {description && <Dialog.Description>{description}</Dialog.Description>}</div>
              <Dialog.Close className="fs-close" aria-label="关闭抽屉">×</Dialog.Close>
            </header>
            <div className="fs-body">{children}</div>
            {footer && <footer className="fs-actions">{footer}</footer>}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
