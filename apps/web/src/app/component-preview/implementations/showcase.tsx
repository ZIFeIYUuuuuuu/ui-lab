"use client";

import { useState, type ComponentType } from "react";
import { MotionConfig } from "motion/react";
import { Button } from "../upstream/shadcn-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../upstream/shadcn-card";
import { MagicCard } from "../upstream/magic-card";
import { Input } from "../upstream/shadcn-ui--input";
import { GradientHeading } from "../upstream/cult-ui--gradient-heading";
import { ShiftCard } from "../upstream/cult-ui--shift-card";
import TextureCard from "../upstream/cult-ui--texture-card";
import { AnimatedGradientText } from "../upstream/magic-ui--animated-gradient-text";
import { BorderBeam } from "../upstream/magic-ui--border-beam";
import { Spotlight } from "../upstream/motion-primitives--spotlight";
import { AnimatedGroup } from "../upstream/motion-primitives--animated-group";
import { TextEffect } from "../upstream/motion-primitives--text-effect";
import { BaseButtonExample, BaseDialogExample, BaseTooltipExample, RadixDialogExample, RadixTooltipExample, TabsExample } from "./primitives";
import { RecreatedDialog } from "./dialog";
import { RecreatedSheet } from "./sheet";
import { DrawerExample } from "./drawer";
import { baseExamples } from "./base-examples";
import { additionalExamples } from "./additional-effects";
import styles from "../frame.module.css";

type Props = { pointerMotion: boolean; motionEnabled: boolean; inline: boolean };

function ButtonExample({ inline }: Props) {
  const [state, setState] = useState("Default");
  const [count, setCount] = useState(0);
  return <div className={styles.controls}>
    {!inline && <label>预览状态 <select className={styles.select} value={state} onChange={(event) => setState(event.target.value)}>
      {["Default", "Hover", "Focus", "Active", "Disabled"].map((value) => <option key={value}>{value}</option>)}
    </select></label>}
    <div className={styles.buttonRow}>
      <Button data-preview-state={state} disabled={state === "Disabled"} onClick={() => setCount(count + 1)}>确认</Button>
      {inline && <Button variant="outline" className={styles.secondary} onClick={() => setCount(0)}>重置</Button>}
    </div>
    {count > 0 && <p role="status">已确认 {count} 次</p>}
  </div>;
}

function CardExample() {
  const [show, setShow] = useState(false);
  return <Card className={styles.card}>
    <CardHeader><CardTitle role="heading" aria-level={2}>项目概览</CardTitle><CardDescription>查看项目的最新状态。</CardDescription></CardHeader>
    <CardContent>当前版本 <strong>1.0</strong></CardContent>
    <CardFooter><button className={styles.smallAction} onClick={() => setShow(!show)} aria-expanded={show}>项目设置</button>
      {show && <span role="status"> · 已开启通知</span>}</CardFooter>
  </Card>;
}

function MagicExample({ pointerMotion }: Props) {
  const content = <div className={styles.magicBody}><h2>指针聚光预览</h2>
    <p>{pointerMotion ? "移过卡面，观察聚光的位置变化。" : "触控或减少动态效果环境使用静态样式。"}</p></div>;
  return <MotionConfig reducedMotion="user">{pointerMotion ? <MagicCard className={styles.magic}>{content}</MagicCard>
    : <div className={styles.magicFallback}>{content}</div>}</MotionConfig>;
}

function SpotlightExample({ pointerMotion }: Props) {
  return <div className={styles.spotlightStage} data-spotlight-host>
    {pointerMotion && <Spotlight size={170} className="bg-primary/55 blur-2xl" />}
    <div className="relative"><h2>聚光装饰</h2><p>{pointerMotion ? "移动鼠标观察容器内光斑。" : "当前环境保留静态容器。"}</p></div>
  </div>;
}

function GradientExample({ motionEnabled }: Props) {
  const [playing, setPlaying] = useState(false);
  return <div className={styles.controls}>
    <div className={playing && motionEnabled ? styles.gradientPlaying : styles.gradientPaused}><AnimatedGradientText>色彩流动</AnimatedGradientText></div>
    <button className={styles.action} disabled={!motionEnabled} onClick={() => setPlaying(!playing)}>{playing ? "暂停" : "播放"}</button>
  </div>;
}

function BeamExample({ motionEnabled }: Props) {
  const [playing, setPlaying] = useState(false);
  return <div className={styles.beam}>
    {playing && motionEnabled && <BorderBeam duration={4} size={58} />}
    <p>边缘光带</p><button className={styles.action} disabled={!motionEnabled} onClick={() => setPlaying(!playing)}>{playing ? "停止" : "播放"}</button>
  </div>;
}

function GroupExample({ motionEnabled }: Props) {
  const [key, setKey] = useState(0);
  const children = ["结构", "间距", "色彩"].map((label) => <span className={styles.chip} key={label}>{label}</span>);
  return <div className={styles.controls}>
    {!!key && motionEnabled ? <AnimatedGroup key={key} className={styles.buttonRow} preset="scale">{children}</AnimatedGroup> : <div className={styles.buttonRow}>{children}</div>}
    <button className={styles.action} disabled={!motionEnabled} onClick={() => setKey(key + 1)}>重播入场</button>
  </div>;
}

function TextExample({ motionEnabled }: Props) {
  const [key, setKey] = useState(0);
  return <div className={styles.controls}>
    {!!key && motionEnabled ? <TextEffect key={key} per="char" preset="fade-in-blur">让文字逐步出现</TextEffect> : <p>让文字逐步出现</p>}
    <button className={styles.action} disabled={!motionEnabled} onClick={() => setKey(key + 1)}>重播文字</button>
  </div>;
}

export const showcases: Partial<Record<string, ComponentType<Props>>> = {
  ...baseExamples, ...additionalExamples,
  "base-ui/button": BaseButtonExample, "base-ui/dialog": BaseDialogExample, "base-ui/tooltip": BaseTooltipExample,
  "radix-ui/dialog": RadixDialogExample, "radix-ui/tabs": TabsExample, "radix-ui/tooltip": RadixTooltipExample,
  "shadcn-ui/button": ButtonExample, "shadcn-ui/card": CardExample, "shadcn-ui/dialog": RecreatedDialog, "shadcn-ui/sheet": RecreatedSheet,
  "shadcn-ui/input": () => <label className={styles.controls}>项目名称<Input className={styles.input} placeholder="输入项目名称" /></label>,
  "magic-ui/magic-card": MagicExample, "magic-ui/animated-gradient-text": GradientExample, "magic-ui/border-beam": BeamExample,
  "motion-primitives/spotlight": SpotlightExample, "motion-primitives/animated-group": GroupExample, "motion-primitives/text-effect": TextExample,
  "cult-ui/gradient-heading": () => <GradientHeading>色彩层级</GradientHeading>,
  "cult-ui/shift-card": ({ motionEnabled }) => <MotionConfig reducedMotion={motionEnabled ? "user" : "always"}><ShiftCard className={styles.shift}
    topContent={<strong>发布检查</strong>} topAnimateContent={<strong>检查通过</strong>}
    middleContent={<p>预览与文档已更新</p>} bottomContent={<p>最近同步 · 今天</p>} /></MotionConfig>,
  "cult-ui/texture-card": () => <TextureCard className={styles.texture}><h2>纹理卡片</h2><p>浅层边框与背景纹理</p></TextureCard>,
  "ui-lab/drawer": DrawerExample,
};
