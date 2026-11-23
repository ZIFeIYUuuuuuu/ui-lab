"use client";

import { useId, useState, type ReactNode } from "react";
import { Accordion } from "@base-ui/react/accordion";
import { Avatar } from "@base-ui/react/avatar";
import { Checkbox } from "@base-ui/react/checkbox";
import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { ChevronDown } from "lucide-react";
import { Collapsible } from "@base-ui/react/collapsible";
import { Popover } from "@base-ui/react/popover";
import { Progress } from "@base-ui/react/progress";
import { Slider } from "@base-ui/react/slider";
import { Switch } from "@base-ui/react/switch";
import { Tabs } from "@base-ui/react/tabs";
import { Toggle } from "@base-ui/react/toggle";
import styles from "../frame.module.css";

function CheckRow({ title, detail, children, compact }: { title: string; detail?: string; children: ReactNode; compact?: boolean }) {
  return <label className={styles.checkRow} data-compact={compact}>
    {children}<span><strong>{title}</strong>{detail && <small>{detail}</small>}</span>
  </label>;
}

const notificationChannels = [
  { value: "email", label: "邮件通知" }, { value: "product", label: "产品更新" },
  { value: "activity", label: "活动消息" }, { value: "security", label: "安全提醒（管理员设置）", disabled: true },
];
const selectableChannels = notificationChannels.filter(({ disabled }) => !disabled).map(({ value }) => value);
const sections = [
  { id: "review", heading: "发布要求", copy: "先完成审核，再发布到工作区。", detail: "需一位维护者批准变更。" },
  { id: "members", heading: "协作范围", copy: "项目成员可以查看当前版本。", detail: "外部链接保持关闭。" },
  { id: "rollback", heading: "回滚计划", copy: "发布后保留上一版部署。", detail: "维护者可以在部署记录中恢复。" },
];

export const baseExamples = {
  "base-ui/accordion": function AccordionExample() {
    const [multiple, setMultiple] = useState(false);
    const [value, setValue] = useState<string[]>([]);
    return <section className={styles.demoPanel}>
      <header className={styles.demoHeader}><h2>发布手册</h2>
        <button className={styles.smallAction} aria-pressed={multiple} onClick={() => {
          if (multiple) setValue(value.slice(-1));
          setMultiple(!multiple);
        }}>允许多项展开</button></header>
      <Accordion.Root multiple={multiple} value={value} onValueChange={setValue} className={styles.disclosureGroup}>
        {sections.map(({ id, heading, copy, detail }) => <Accordion.Item key={id} value={id}>
          <Accordion.Header><Accordion.Trigger className={styles.disclosureTrigger}>{heading}<ChevronDown aria-hidden="true" size={16} /></Accordion.Trigger></Accordion.Header>
          <Accordion.Panel className={styles.accordionPanel}><div className={styles.disclosureBody}><p>{copy}</p><small>{detail}</small></div></Accordion.Panel>
        </Accordion.Item>)}
      </Accordion.Root>
    </section>;
  },
  "base-ui/avatar": function AvatarExample() {
    return <Avatar.Root className={styles.avatar} role="img" aria-label="工作区头像，林宁">
      <Avatar.Fallback>林</Avatar.Fallback>
    </Avatar.Root>;
  },
  "base-ui/checkbox": function CheckboxExample() {
    const [checked, setChecked] = useState(false);
    const digest = useId();
    return <section className={styles.demoPanel} aria-label="通知偏好">
      <header className={styles.demoHeader}><h2>通知偏好</h2><output className={styles.inlineStatus}>{checked ? "更新已开启" : "更新已关闭"}</output></header>
      <div className={styles.settingsRows}>
        <CheckRow title="订阅更新" detail="只在新版本发布时发送">
          <Checkbox.Root className={styles.check} checked={checked} onCheckedChange={setChecked}><Checkbox.Indicator aria-hidden="true">✓</Checkbox.Indicator></Checkbox.Root>
        </CheckRow>
        <CheckRow title="每周摘要" compact><Checkbox.Root className={styles.check} defaultChecked aria-describedby={digest}>
          <Checkbox.Indicator aria-hidden="true">✓</Checkbox.Indicator></Checkbox.Root></CheckRow>
        <small id={digest}>每周一 · 邮件</small>
        <CheckRow title="安全提醒" detail="由管理员配置" compact><Checkbox.Root className={styles.check} disabled defaultChecked>
          <Checkbox.Indicator aria-hidden="true">✓</Checkbox.Indicator></Checkbox.Root></CheckRow>
      </div>
    </section>;
  },
  "base-ui/checkbox-group": function CheckboxGroupExample() {
    const [values, setValues] = useState(["email"]);
    const heading = useId();
    const count = values.filter((value) => value !== "security").length;
    return <section className={styles.demoPanel}>
      <header className={styles.demoHeader}><h2 id={heading}>通知渠道</h2><output className={styles.inlineStatus}>已选 {count} / 3</output></header>
      <CheckboxGroup aria-labelledby={heading} allValues={selectableChannels} value={values} onValueChange={setValues} className={styles.settingsRows}>
        <CheckRow title="全选可用渠道"><Checkbox.Root parent className={styles.check}>
          <Checkbox.Indicator aria-hidden="true" render={(props, state) => <span {...props}>{state.indeterminate ? "−" : "✓"}</span>} />
        </Checkbox.Root></CheckRow>
        {notificationChannels.map(({ value, label, disabled }) => <CheckRow key={value} title={label} compact>
          <Checkbox.Root className={styles.check} name={value} value={value} disabled={disabled}>
            <Checkbox.Indicator aria-hidden="true">✓</Checkbox.Indicator>
          </Checkbox.Root>
        </CheckRow>)}
      </CheckboxGroup>
    </section>;
  },
  "base-ui/collapsible": function CollapsibleExample() {
    return <section className={styles.demoPanel}>
      <header className={styles.demoHeader}><h2>生产环境</h2><span className={styles.inlineStatus}>已就绪</span></header>
      <Collapsible.Root className={styles.disclosureGroup}>
        <Collapsible.Trigger className={styles.disclosureTrigger}>显示部署详情<ChevronDown aria-hidden="true" size={16} /></Collapsible.Trigger>
        <Collapsible.Panel className={styles.collapsiblePanel}>
          <div className={styles.disclosureBody}>
            <p>部署状态 · 已就绪</p>
            <dl className={styles.demoFacts}><dt>环境</dt><dd>Production</dd><dt>区域</dt><dd>亚太 · 东京</dd></dl>
            <small>变量由项目维护者管理。</small>
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </section>;
  },
  "base-ui/popover": function PopoverExample() {
    const [side, setSide] = useState<"top" | "bottom" | "left" | "right">("bottom");
    const [done, setDone] = useState(false);
    return <section className={styles.demoPanel}>
      <header className={styles.demoHeader}><h2>同步详情</h2><span className={styles.inlineStatus}>{done ? "已标记" : "刚刚更新"}</span></header>
      <label className={styles.demoField}>首选方向 <select className={styles.select} value={side} onChange={(event) => setSide(event.target.value as typeof side)}>
        <option value="bottom">下方</option><option value="top">上方</option><option value="left">左侧</option><option value="right">右侧</option>
      </select></label>
      <Popover.Root><Popover.Trigger className={styles.action}>查看同步详情</Popover.Trigger>
        <Popover.Portal><Popover.Positioner side={side} sideOffset={8} collisionPadding={12} className={styles.demoPositioner}>
          <Popover.Popup className={styles.popoverCard}><Popover.Arrow className={styles.popoverArrow} />
            <Popover.Title>工作区已同步</Popover.Title><Popover.Description>3 个资源已更新，审核队列中暂无冲突。</Popover.Description>
            <Popover.Close className={styles.smallAction} onClick={() => setDone(true)}>标记为已读</Popover.Close>
          </Popover.Popup>
        </Popover.Positioner></Popover.Portal>
      </Popover.Root>
    </section>;
  },
  "base-ui/progress": function ProgressExample() {
    const [value, setValue] = useState(40);
    const complete = value === 100;
    return <section className={styles.demoPanel}>
      <Progress.Root value={value}>
        <div className={styles.demoHeader}><Progress.Label>素材上传</Progress.Label><Progress.Value /></div>
        <Progress.Track className={styles.track}><Progress.Indicator className={styles.indicator} /></Progress.Track>
      </Progress.Root>
      <p role="status" className={styles.demoBodyText}>{complete ? "上传完成 · 文件可供审阅" : value >= 80 ? "正在校验文件" : "正在上传 design-tokens.zip"}</p>
      <button className={styles.action} onClick={() => setValue(complete ? 0 : Math.min(100, value + 20))}>{complete ? "重新上传" : "更新进度"}</button>
    </section>;
  },
  "base-ui/slider": function SliderExample() {
    return <section className={styles.demoPanel}>
      <header className={styles.demoHeader}><h2>播放设置</h2><span className={styles.inlineStatus}>设备配置</span></header>
      <Slider.Root defaultValue={40} step={5} aria-label="预览音量">
        <div className={styles.demoHeader}><Slider.Label>预览音量</Slider.Label><Slider.Value /></div>
        <Slider.Control className={styles.sliderControl}><Slider.Track className={styles.track}>
          <Slider.Indicator className={styles.indicator} /><Slider.Thumb className={styles.thumb} />
        </Slider.Track></Slider.Control>
      </Slider.Root>
      <Slider.Root defaultValue={[3, 9]} max={12}>
        <div className={styles.demoHeader}><Slider.Label>预览片段（秒）</Slider.Label><Slider.Value /></div>
        <Slider.Control className={styles.sliderControl}><Slider.Track className={styles.track}>
          <Slider.Indicator className={styles.indicator} /><Slider.Thumb index={0} getAriaLabel={() => "片段开始"} className={styles.thumb} /><Slider.Thumb index={1} getAriaLabel={() => "片段结束"} className={styles.thumb} />
        </Slider.Track></Slider.Control>
      </Slider.Root>
      <Slider.Root disabled defaultValue={60} className={styles.lockedTrack}>
        <Slider.Label>锁定输出</Slider.Label><Slider.Control className={styles.sliderControl}><Slider.Track className={styles.track}><Slider.Thumb className={styles.thumb} /></Slider.Track></Slider.Control>
      </Slider.Root>
    </section>;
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
