"use client";

import { useState } from "react";
import { Accordion } from "@base-ui/react/accordion";
import { Avatar } from "@base-ui/react/avatar";
import { Checkbox } from "@base-ui/react/checkbox";
import { Collapsible } from "@base-ui/react/collapsible";
import { Popover } from "@base-ui/react/popover";
import { Progress } from "@base-ui/react/progress";
import { Slider } from "@base-ui/react/slider";
import { Switch } from "@base-ui/react/switch";
import { Tabs } from "@base-ui/react/tabs";
import { Toggle } from "@base-ui/react/toggle";
import styles from "../frame.module.css";

export const baseExamples = {
  "base-ui/accordion": function AccordionExample() {
    return <Accordion.Root className={styles.sample}>
      <Accordion.Item><Accordion.Header><Accordion.Trigger className={styles.action}>发布要求</Accordion.Trigger></Accordion.Header>
        <Accordion.Panel className={styles.samplePanel}>先完成审核，再发布到工作区。</Accordion.Panel></Accordion.Item>
      <Accordion.Item><Accordion.Header><Accordion.Trigger className={styles.action}>协作范围</Accordion.Trigger></Accordion.Header>
        <Accordion.Panel className={styles.samplePanel}>项目成员可以查看当前版本。</Accordion.Panel></Accordion.Item>
    </Accordion.Root>;
  },
  "base-ui/avatar": function AvatarExample() {
    return <Avatar.Root className={styles.avatar} role="img" aria-label="工作区头像，林宁">
      <Avatar.Fallback>林</Avatar.Fallback>
    </Avatar.Root>;
  },
  "base-ui/checkbox": function CheckboxExample() {
    return <label className={styles.exampleRow}><Checkbox.Root className={styles.check}>
      <Checkbox.Indicator aria-hidden="true">✓</Checkbox.Indicator>
    </Checkbox.Root>订阅更新</label>;
  },
  "base-ui/collapsible": function CollapsibleExample() {
    return <Collapsible.Root className={styles.sample}>
      <Collapsible.Trigger className={styles.action}>显示部署详情</Collapsible.Trigger>
      <Collapsible.Panel className={styles.samplePanel}>部署状态 · 已就绪</Collapsible.Panel>
    </Collapsible.Root>;
  },
  "base-ui/popover": function PopoverExample() {
    return <Popover.Root><Popover.Trigger className={styles.action}>查看同步详情</Popover.Trigger>
      <Popover.Portal><Popover.Positioner sideOffset={8}>
        <Popover.Popup className={styles.tip}><Popover.Title>已同步</Popover.Title>
          <Popover.Description>当前列表已更新。</Popover.Description></Popover.Popup>
      </Popover.Positioner></Popover.Portal>
    </Popover.Root>;
  },
  "base-ui/progress": function ProgressExample() {
    const [value, setValue] = useState(40);
    return <div className={styles.sample}><Progress.Root value={value}>
      <div className={styles.exampleRow}><Progress.Label>上传进度</Progress.Label><Progress.Value /></div>
      <Progress.Track className={styles.track}><Progress.Indicator className={styles.indicator} /></Progress.Track>
    </Progress.Root><button className={styles.action} onClick={() => setValue(value === 100 ? 0 : Math.min(100, value + 20))}>更新进度</button></div>;
  },
  "base-ui/slider": function SliderExample() {
    return <Slider.Root className={styles.sample} defaultValue={40}>
      <div className={styles.exampleRow}><Slider.Label>预览音量</Slider.Label><Slider.Value /></div>
      <Slider.Control className={styles.sliderControl}><Slider.Track className={styles.track}>
        <Slider.Indicator className={styles.indicator} /><Slider.Thumb className={styles.thumb} />
      </Slider.Track></Slider.Control>
    </Slider.Root>;
  },
  "base-ui/switch": function SwitchExample() {
    return <label className={styles.exampleRow}><Switch.Root className={styles.switch}>
      <Switch.Thumb className={styles.switchThumb} />
    </Switch.Root>接收通知</label>;
  },
  "base-ui/tabs": function TabsExample() {
    return <Tabs.Root defaultValue="overview" className={styles.tabs}>
      <Tabs.List aria-label="工作区内容"><Tabs.Tab value="overview">概览</Tabs.Tab><Tabs.Tab value="history">历史</Tabs.Tab></Tabs.List>
      <Tabs.Panel value="overview">当前版本 · 已发布</Tabs.Panel><Tabs.Panel value="history">最近更新 · 今天</Tabs.Panel>
    </Tabs.Root>;
  },
  "base-ui/toggle": function ToggleExample() {
    return <Toggle className={styles.action} aria-label="收藏预览">★ 收藏</Toggle>;
  },
};
