"use client";

import { useId, useState, type ReactNode } from "react";
import { ContextMenu } from "@base-ui/react/context-menu";
import { Menu } from "@base-ui/react/menu";
import { Menubar } from "@base-ui/react/menubar";
import { NavigationMenu } from "@base-ui/react/navigation-menu";
import { PreviewCard } from "@base-ui/react/preview-card";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Select } from "@base-ui/react/select";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import * as HoverCard from "@radix-ui/react-hover-card";
import * as Toast from "@radix-ui/react-toast";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../upstream/shadcn-ui--resizable";
import styles from "../frame.module.css";

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className={styles.demoPanel}><header className={styles.demoHeader}><h2>{title}</h2></header>{children}</section>;
}

function FileMenu({ label, actions, onSelect }: { label: string; actions: string[]; onSelect: (value: string) => void }) {
  return <Menu.Root><Menu.Trigger className={styles.action}>{label}</Menu.Trigger>
    <Menu.Portal><Menu.Positioner sideOffset={5}><Menu.Popup className={styles.popoverCard}>
      {actions.map((action) => <Menu.Item key={action} className={styles.demoMenuItem} onClick={() => onSelect(action)}>{action}</Menu.Item>)}
      <Menu.Item className={styles.demoMenuItem} disabled>管理权限</Menu.Item>
    </Menu.Popup></Menu.Positioner></Menu.Portal>
  </Menu.Root>;
}

const regions = [
  { value: "tokyo", label: "亚太 · 东京" }, { value: "fra", label: "欧洲 · 法兰克福" }, { value: "local", label: "本地开发" },
];
const plans = ["草稿", "候审", "公开"];

export const libraryExamples = {
  "base-ui/menu": function MenuExample() {
    const [activity, setActivity] = useState("尚未执行操作");
    return <Panel title="封面资产"><p className={styles.demoBodyText}>项目插画 · 版本 3</p>
      <FileMenu label="资产操作" actions={["重命名资产", "创建副本"]} onSelect={setActivity} />
      <output className={styles.inlineStatus}>{activity}</output>
    </Panel>;
  },
  "base-ui/context-menu": function ContextMenuExample() {
    const [activity, setActivity] = useState("等待操作");
    return <Panel title="资源文件">
      <ContextMenu.Root><ContextMenu.Trigger className={styles.contextTarget} tabIndex={0}>
        封面设计.fig <small>右键或长按查看操作</small>
      </ContextMenu.Trigger>
        <ContextMenu.Portal><ContextMenu.Positioner><ContextMenu.Popup className={styles.popoverCard}>
          <ContextMenu.Item className={styles.demoMenuItem} onClick={() => setActivity("已归档封面设计")}>归档文件</ContextMenu.Item>
          <ContextMenu.Item className={styles.demoMenuItem} onClick={() => setActivity("已新建设计副本")}>创建副本</ContextMenu.Item>
        </ContextMenu.Popup></ContextMenu.Positioner></ContextMenu.Portal>
      </ContextMenu.Root>
      <output className={styles.inlineStatus}>{activity}</output>
    </Panel>;
  },
  "base-ui/menubar": function MenubarExample() {
    const [activity, setActivity] = useState("文档已保存");
    return <Panel title="文档工作台"><Menubar className={styles.menuBar}>
      <FileMenu label="文件" actions={["保存文档", "导出文档"]} onSelect={setActivity} />
      <FileMenu label="编辑" actions={["撤销更改", "重做更改"]} onSelect={setActivity} />
    </Menubar><output className={styles.inlineStatus}>{activity}</output></Panel>;
  },
  "base-ui/navigation-menu": function NavigationExample() {
    const [page, setPage] = useState("总览");
    return <Panel title="设计系统">
      <NavigationMenu.Root aria-label="设计系统导航">
        <NavigationMenu.List className={styles.menuBar}>
          {["组件", "规范"].map((name) => <NavigationMenu.Item key={name} value={name}>
            <NavigationMenu.Trigger className={styles.action}>{name}</NavigationMenu.Trigger>
            <NavigationMenu.Content className={styles.navContent}>
              <NavigationMenu.Link className={styles.demoMenuItem} href="#current-section" onClick={() => setPage(name + "索引")}>{name}索引</NavigationMenu.Link>
            </NavigationMenu.Content>
          </NavigationMenu.Item>)}
        </NavigationMenu.List>
        <NavigationMenu.Portal><NavigationMenu.Positioner sideOffset={6}><NavigationMenu.Popup className={styles.popoverCard}><NavigationMenu.Viewport /></NavigationMenu.Popup></NavigationMenu.Positioner></NavigationMenu.Portal>
      </NavigationMenu.Root>
      <output id="current-section" className={styles.inlineStatus}>当前页面 · {page}</output>
    </Panel>;
  },
  "base-ui/preview-card": function ProfileExample() {
    return <Panel title="项目成员"><p className={styles.demoBodyText}>负责组件文档的协作者</p>
      <PreviewCard.Root><PreviewCard.Trigger className={styles.demoLink} href="#profile">林宁 · 设计工程</PreviewCard.Trigger>
        <PreviewCard.Portal><PreviewCard.Positioner sideOffset={6}><PreviewCard.Popup className={styles.popoverCard}>
          <strong>林宁</strong><p>维护 14 个组件与主题指南。</p>
        </PreviewCard.Popup></PreviewCard.Positioner></PreviewCard.Portal>
      </PreviewCard.Root><small id="profile">项目权限 · 维护者</small>
    </Panel>;
  },
  "base-ui/radio-group": function RadioGroupExample() {
    const [value, setValue] = useState("候审");
    const description = useId();
    return <Panel title="发布可见性"><p id={description} className={styles.demoBodyText}>每次发布只能选择一个状态。</p>
      <RadioGroup aria-label="发布状态" aria-describedby={description} value={value} onValueChange={setValue} className={styles.settingsRows}>
        {plans.map((plan) => <label className={styles.optionRow} key={plan}><Radio.Root value={plan} className={styles.radio}><Radio.Indicator /></Radio.Root>{plan}</label>)}
      </RadioGroup><output className={styles.inlineStatus}>当前 · {value}</output>
    </Panel>;
  },
  "base-ui/select": function SelectExample() {
    const heading = useId();
    return <Panel title="部署区域"><p id={heading} className={styles.demoBodyText}>最近用户所在区域</p>
      <Select.Root defaultValue="tokyo" items={regions}>
        <Select.Trigger aria-labelledby={heading} className={styles.action}><Select.Value /><Select.Icon> ▾</Select.Icon></Select.Trigger>
        <Select.Portal><Select.Positioner sideOffset={6} alignItemWithTrigger={false}><Select.Popup className={styles.popoverCard}><Select.List>
          {regions.map(({ value, label }) => <Select.Item value={value} key={value} className={styles.demoMenuItem}>
            <Select.ItemText>{label}</Select.ItemText><Select.ItemIndicator aria-hidden="true"> ✓</Select.ItemIndicator>
          </Select.Item>)}
        </Select.List></Select.Popup></Select.Positioner></Select.Portal>
      </Select.Root>
    </Panel>;
  },
  "radix-ui/alert-dialog": function AlertDialogExample() {
    const [done, setDone] = useState(false);
    return <Panel title="清理历史版本"><p className={styles.demoBodyText}>归档 2024 年 8 月的构建产物。</p>
      <AlertDialog.Root><AlertDialog.Trigger className={styles.action}>归档历史版本</AlertDialog.Trigger>
        <AlertDialog.Portal><AlertDialog.Overlay className={styles.backdrop} /><AlertDialog.Content className={styles.popup}>
          <AlertDialog.Title>确认归档</AlertDialog.Title><AlertDialog.Description>已发布的版本仍可访问。</AlertDialog.Description>
          <div className={styles.buttonRow}><AlertDialog.Cancel className={styles.action}>取消</AlertDialog.Cancel>
            <AlertDialog.Action className={styles.action} onClick={() => setDone(true)}>确认归档</AlertDialog.Action></div>
        </AlertDialog.Content></AlertDialog.Portal>
      </AlertDialog.Root>
      {done && <output className={styles.inlineStatus}>历史版本已归档</output>}
    </Panel>;
  },
  "radix-ui/hover-card": function HoverCardExample() {
    return <Panel title="审查负责人"><p className={styles.demoBodyText}>移到负责人名字上查看工作简介。</p>
      <HoverCard.Root openDelay={240} closeDelay={100}>
        <HoverCard.Trigger href="#reviewer" className={styles.demoLink}>陈舟 · 设计审查</HoverCard.Trigger>
        <HoverCard.Portal><HoverCard.Content className={styles.popoverCard} sideOffset={6}>
          <strong>陈舟</strong><p>组件无障碍与交互审查。</p><small>本周已审查 8 项。</small>
        </HoverCard.Content></HoverCard.Portal>
      </HoverCard.Root><small id="reviewer">设计审查 · 工作区成员</small>
    </Panel>;
  },
  "radix-ui/toast": function ToastExample() {
    const [id, setId] = useState(0);
    return <Toast.Provider duration={4500}><Panel title="导出设计文件">
      <p className={styles.demoBodyText}>导出会显示一条可关闭的状态通知。</p>
      <button className={styles.action} onClick={() => setId((value) => value + 1)}>导出文件</button>
      {id > 0 && <Toast.Root key={id} defaultOpen className={styles.toastCard}>
        <Toast.Title>导出完成</Toast.Title><Toast.Description>design-tokens.json 已生成。</Toast.Description>
        <Toast.Close className={styles.smallAction}>关闭通知</Toast.Close>
      </Toast.Root>}
    </Panel><Toast.Viewport className={styles.toastViewport} /></Toast.Provider>;
  },
  "shadcn-ui/resizable": function ResizableExample() {
    return <Panel title="代码分栏">
      <ResizablePanelGroup className={styles.resizableExample} aria-label="编辑器分栏">
        <ResizablePanel defaultSize="42%" minSize="25%"><div><strong>项目文件</strong><small>index.ts</small></div></ResizablePanel>
        <ResizableHandle aria-label="调节文件面板宽度" className={styles.resizeHandle} withHandle />
        <ResizablePanel defaultSize="58%" minSize="32%"><div><strong>源码预览</strong><small>export const theme</small></div></ResizablePanel>
      </ResizablePanelGroup>
      <p className={styles.demoBodyText}>拖动分隔条，或聚焦后用方向键调整。</p>
    </Panel>;
  },
};
