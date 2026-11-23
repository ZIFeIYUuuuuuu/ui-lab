"use client";

import { useState } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import * as RadixDialog from "@radix-ui/react-dialog";
import * as RadixTooltip from "@radix-ui/react-tooltip";
import * as Tabs from "@radix-ui/react-tabs";
import styles from "../frame.module.css";

export function BaseButtonExample() {
  const [count, setCount] = useState(0);
  return <BaseButton className={styles.action} onClick={() => setCount((n) => n + 1)}>执行操作 <output>{count}</output></BaseButton>;
}

export function BaseDialogExample() {
  return <BaseDialog.Root>
    <BaseDialog.Trigger className={styles.action}>打开设置</BaseDialog.Trigger>
    <BaseDialog.Portal><BaseDialog.Backdrop className={styles.backdrop} />
      <BaseDialog.Popup className={styles.popup}>
        <BaseDialog.Title>设置</BaseDialog.Title>
        <BaseDialog.Description>调整此预览的显示偏好。</BaseDialog.Description>
        <BaseDialog.Close className={styles.action}>完成</BaseDialog.Close>
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  </BaseDialog.Root>;
}

export function RadixDialogExample() {
  return <RadixDialog.Root>
    <RadixDialog.Trigger className={styles.action}>打开确认对话框</RadixDialog.Trigger>
    <RadixDialog.Portal><RadixDialog.Overlay className={styles.backdrop} />
      <RadixDialog.Content className={styles.popup}>
        <RadixDialog.Title>确认归档</RadixDialog.Title>
        <RadixDialog.Description>归档当前示例，内容将留在项目里。</RadixDialog.Description>
        <RadixDialog.Close className={styles.action}>完成</RadixDialog.Close>
      </RadixDialog.Content>
    </RadixDialog.Portal>
  </RadixDialog.Root>;
}

export function BaseTooltipExample() {
  const [open, setOpen] = useState(false);
  return <BaseTooltip.Provider delay={120}><BaseTooltip.Root open={open} onOpenChange={setOpen}>
    <BaseTooltip.Trigger className={styles.action} aria-describedby={open ? "base-preview-tip" : undefined}>同步状态</BaseTooltip.Trigger>
    <BaseTooltip.Portal><BaseTooltip.Positioner sideOffset={8}>
      <BaseTooltip.Popup id="base-preview-tip" role="tooltip" className={styles.tip}>已同步到当前工作区</BaseTooltip.Popup>
    </BaseTooltip.Positioner></BaseTooltip.Portal>
  </BaseTooltip.Root></BaseTooltip.Provider>;
}

export function RadixTooltipExample() {
  return <RadixTooltip.Provider delayDuration={120}><RadixTooltip.Root>
    <RadixTooltip.Trigger className={styles.action}>快捷键</RadixTooltip.Trigger>
    <RadixTooltip.Portal><RadixTooltip.Content className={styles.tip} sideOffset={8}>按 ⌘ K 打开搜索</RadixTooltip.Content></RadixTooltip.Portal>
  </RadixTooltip.Root></RadixTooltip.Provider>;
}

export function TabsExample() {
  return <Tabs.Root defaultValue="overview" className={styles.tabs}>
    <Tabs.List aria-label="项目视图">
      <Tabs.Trigger value="overview">概览</Tabs.Trigger>
      <Tabs.Trigger value="activity">动态</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="overview">项目就绪，所有检查已通过。</Tabs.Content>
    <Tabs.Content value="activity">最近一次更新 · 刚刚</Tabs.Content>
  </Tabs.Root>;
}
