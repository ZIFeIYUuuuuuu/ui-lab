"use client";

import { useId, useState } from "react";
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

function TooltipTarget({ label, text, side }: { label: string; text: string; side: "top" | "bottom" }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return <BaseTooltip.Root open={open} onOpenChange={setOpen}>
    <BaseTooltip.Trigger className={styles.action} aria-describedby={open ? id : undefined}>{label}</BaseTooltip.Trigger>
    <BaseTooltip.Portal><BaseTooltip.Positioner side={side} sideOffset={7}>
      <BaseTooltip.Popup id={id} role="tooltip" className={styles.tip}>{text}</BaseTooltip.Popup>
    </BaseTooltip.Positioner></BaseTooltip.Portal>
  </BaseTooltip.Root>;
}

export function BaseTooltipExample() {
  return <section className={styles.demoPanel}>
    <header className={styles.demoHeader}><h2>工具栏提示</h2></header>
    <p className={styles.demoBodyText}>指向工具或用 Tab 查看操作说明。</p>
    <BaseTooltip.Provider delay={350} closeDelay={120}><div className={styles.buttonRow}>
      <TooltipTarget label="同步状态" text="已同步到当前工作区" side="top" />
      <TooltipTarget label="导出" text="下载当前版本快照" side="bottom" />
    </div></BaseTooltip.Provider>
  </section>;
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
