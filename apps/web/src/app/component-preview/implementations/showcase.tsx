"use client";

import { useState, type ComponentType } from "react";
import { ExperimentPreview } from "../../experiments/experiment-preview";
import { MotionConfig } from "motion/react";
import { Button } from "../upstream/shadcn-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../upstream/shadcn-card";
import { MagicCard } from "../upstream/magic-card";
import { Input } from "../upstream/shadcn-ui--input";
import { GradientHeading } from "../upstream/cult-ui--gradient-heading";
import { ShiftCard } from "../upstream/cult-ui--shift-card";
import TextureCard from "../upstream/cult-ui--texture-card";
import { AnimatedGradientText } from "../upstream/magic-ui--animated-gradient-text";
import { BeamExample } from "./beam";
import { RouteBeamExample } from "./route-beam";
import { Magnetic } from "../upstream/motion-primitives--magnetic";
import { Spotlight } from "../upstream/motion-primitives--spotlight";
import { AnimatedGroup } from "../upstream/motion-primitives--animated-group";
import { TextEffect } from "../upstream/motion-primitives--text-effect";
import { BaseButtonExample, BaseDialogExample, BaseTooltipExample, RadixDialogExample, RadixTooltipExample, TabsExample } from "./primitives";
import { RecreatedDialog } from "./dialog";
import { RecreatedSheet } from "./sheet";
import { DrawerExample } from "./drawer";
import { baseExamples } from "./base-examples";
import { libraryExamples } from "./library-examples";
import { RecreatedBreadcrumb, RecreatedCheckbox } from "./recreated-controls";
import { ecosystemExamples } from "./ecosystem-examples";
import { additionalExamples } from "./additional-effects";
import { DockExample } from "./dock";
import { MorphingDialogExample } from "./morphing-dialog";
import { DecryptedTextExample } from "./decrypted-text";
import { ElasticSliderExample } from "./elastic-slider";
import { BlurTextExample } from "./blur-text";
import { ThreadsExample } from "./threads";
import { TiltCardExample } from "./tilt-card";
import { SpotlightEntryExample } from "./spotlight-entry";
import styles from "../frame.module.css";

type Props = { pointerMotion: boolean; motionEnabled: boolean; animationActive: boolean; inline: boolean };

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
  const [lit, setLit] = useState(false);
  const content = <div className={styles.magicBody}><span className={styles.inlineStatus}>组件项目 · 最近访问</span><h2>指针聚光预览</h2>
    <p>{pointerMotion ? "移过卡面，观察聚光的位置变化。" : "轻触或按键切换光效。"}</p></div>;
  return <MotionConfig reducedMotion="user">{pointerMotion
    ? <MagicCard className={styles.magic}>{content}</MagicCard>
    : <button className={styles.magicFallback} aria-pressed={lit} onClick={() => setLit(!lit)}>{content}</button>}</MotionConfig>;
}

function SpotlightExample({ pointerMotion }: Props) {
  const [lit, setLit] = useState(false);
  return <div className={styles.spotlightStage} data-spotlight-host data-lit={lit}>
    {pointerMotion && <Spotlight size={260} className="bg-primary/75 blur-2xl" />}
    <div className="relative"><span className={styles.inlineStatus}>背景特效 · 栅格</span><h2>聚光装饰</h2><p>{pointerMotion ? "移动鼠标观察容器内光斑。" : "轻触或按键切换光效。"}</p>
      {!pointerMotion && <button className={styles.smallAction} aria-pressed={lit} onClick={() => setLit(!lit)}>聚光</button>}</div>
  </div>;
}

function ShiftExample({ motionEnabled }: Props) {
  const [checked, setChecked] = useState(false);
  return <div className={styles.shiftSample}>
    <MotionConfig reducedMotion={motionEnabled ? "user" : "always"} transition={motionEnabled ? undefined : { duration: 0 }}>
      <ShiftCard className={styles.shift} {...(!motionEnabled ? { initial: false, whileHover: undefined } : {})}
        topContent={<strong>发布检查</strong>} topAnimateContent={<strong>检查通过</strong>}
        middleContent={<div><p>{checked ? "检查通过 · 可以发布" : "预览与文档已更新"}</p>{checked && <small>文档、键盘、移动端 · 3 项已验</small>}</div>}
        bottomContent={<p>最近同步 · 今天</p>} />
    </MotionConfig>
    <button className={styles.smallAction} aria-pressed={checked} onClick={() => setChecked(!checked)}>切换检查状态</button>
  </div>;
}

function MagneticExample({ pointerMotion }: Props) {
  const [saved, setSaved] = useState(false);
  const button = <button className={styles.action} aria-pressed={saved} onClick={() => setSaved(!saved)}>{saved ? "已收藏" : "收藏组件"}</button>;
  return <section className={styles.magneticStage} data-magnetic-host>
    {pointerMotion ? <Magnetic range={90} intensity={.9}><div className={styles.magneticTarget}>{button}</div></Magnetic> : button}
  </section>;
}

function GradientExample({ animationActive }: Props) {
  return <header className={styles.gradientSample} data-playing={animationActive}>
    <span className={styles.inlineStatus}>色彩流动</span>
    <h2><AnimatedGradientText colorFrom="#ffb86a" colorTo="#b59cff">让每个界面都有自己的光</AnimatedGradientText></h2>
    <p>暖琥珀与冷紫沿字形连续过渡。</p>
  </header>;
}

function GroupExample({ animationActive }: Props) {
  const children = [["结构", "12 个图层"], ["间距", "8 px 网格"], ["色彩", "6 种角色"]].map(([label, value]) =>
    <div className={styles.groupTile} data-group-tile key={label}><strong>{label}</strong><small>{value}</small></div>);
  return <section className={styles.motionStory}><h2>设计令牌</h2>
    {animationActive ? <AnimatedGroup className={styles.groupTiles} preset="slide">{children}</AnimatedGroup> : <div className={styles.groupTiles}>{children}</div>}
  </section>;
}

function TextExample({ animationActive }: Props) {
  const title = "让文字逐步出现";
  const lines = "先建立阅读焦点。\n再按顺序展开信息。";
  return <section className={styles.motionStory}>
    <span className={styles.inlineStatus}>阅读节奏</span>
    <h2>{animationActive ? <TextEffect as="span" per="char" preset="fade-in-blur">{title}</TextEffect> : title}</h2>
    {animationActive ? <><span className="sr-only">{lines}</span><div aria-hidden="true"><TextEffect delay={.45} per="line" preset="fade-in-blur">{lines}</TextEffect></div></>
      : <p className={styles.storyLines}>{lines}</p>}
  </section>;
}

export const showcases: Partial<Record<string, ComponentType<Props>>> = {
  "magic-ui/animated-beam": RouteBeamExample,
  "magic-ui/dock": DockExample,
  "motion-primitives/morphing-dialog": MorphingDialogExample,
  "react-bits/blur-text": BlurTextExample,
  "react-bits/decrypted-text": DecryptedTextExample,
  "react-bits/elastic-slider": ElasticSliderExample,
  "react-bits/threads": ThreadsExample,
  "aceternity-ui/3d-card-effect": TiltCardExample,
  "aceternity-ui/spotlight": SpotlightEntryExample,
  ...baseExamples, ...additionalExamples, ...libraryExamples, ...ecosystemExamples,
  "shadcn-ui/checkbox": RecreatedCheckbox, "shadcn-ui/breadcrumb": RecreatedBreadcrumb,
  "base-ui/button": BaseButtonExample, "base-ui/dialog": BaseDialogExample, "base-ui/tooltip": BaseTooltipExample,
  "radix-ui/dialog": RadixDialogExample, "radix-ui/tabs": TabsExample, "radix-ui/tooltip": RadixTooltipExample,
  "shadcn-ui/button": ButtonExample, "shadcn-ui/card": CardExample, "shadcn-ui/dialog": RecreatedDialog, "shadcn-ui/sheet": RecreatedSheet,
  "shadcn-ui/input": () => <label className={styles.controls}>项目名称<Input className={styles.input} placeholder="输入项目名称" /></label>,
  "magic-ui/magic-card": MagicExample, "magic-ui/animated-gradient-text": GradientExample, "magic-ui/border-beam": BeamExample,
  "motion-primitives/magnetic": MagneticExample, "motion-primitives/spotlight": SpotlightExample, "motion-primitives/animated-group": GroupExample, "motion-primitives/text-effect": TextExample,
  "cult-ui/gradient-heading": () => <header className={styles.motionStory}><span className={styles.inlineStatus}>样式指南</span><GradientHeading>色彩层级</GradientHeading><p>标题强调重点，正文保持稳定对比。</p></header>,
  "cult-ui/shift-card": ShiftExample,
  "cult-ui/texture-card": () => <TextureCard className={styles.texture}><h2>纹理卡片</h2><p>浅层边框与背景纹理</p></TextureCard>,
  "ui-lab/shared-hoverfill": () => <ExperimentPreview id="shared-hoverfill" />,
  "ui-lab/origin-popover": () => <ExperimentPreview id="origin-popover" />,
  "ui-lab/asymmetric-list": () => <ExperimentPreview id="asymmetric-list" />,
  "ui-lab/adaptive-empty": () => <ExperimentPreview id="adaptive-empty" />,
  "ui-lab/press-hold": () => <ExperimentPreview id="press-hold" />,
  "ui-lab/layered-toast": () => <ExperimentPreview id="layered-toast" />,
  "ui-lab/drawer": DrawerExample,
};
