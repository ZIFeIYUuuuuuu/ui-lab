"use client";

import { useState } from "react";
import { Meter } from "@base-ui/react/meter";
import { ChevronDown } from "lucide-react";
import { Kbd, KbdGroup } from "../upstream/shadcn-ui--kbd";
import { BlurFade } from "../upstream/magic-ui--blur-fade";
import { AnimatedCircularProgressBar } from "../upstream/magic-ui--animated-circular-progress-bar";
import styles from "../frame.module.css";

function RecreatedReleaseAccordion() {
  return <section className={styles.demoPanel}>
    <header className={styles.demoHeader}><h2>发布交接</h2><span className={styles.inlineStatus}>变更预检</span></header>
    <div className={styles.recreatedDisclosure}>
      <details name="review-handoff" open><summary>代码与文档 <ChevronDown size={16} aria-hidden="true" /></summary>
        <p>版本说明已起草，余下一处文档链接待核对。</p>
      </details>
      <details name="review-handoff"><summary>验收进度 <ChevronDown size={16} aria-hidden="true" /></summary>
        <p>通过了桌面与触屏测试，发布后打开告警追踪。</p>
      </details>
      <details name="review-handoff"><summary>回滚准备 <ChevronDown size={16} aria-hidden="true" /></summary>
        <p>已保留前一版本和部署记录，维护者可执行回滚。</p>
      </details>
    </div>
  </section>;
}

function CircularProgressExample() {
  const [value, setValue] = useState(35);
  return <section className={styles.demoPanel}>
    <header className={styles.demoHeader}><h2>静态资源构建</h2><span className={styles.inlineStatus}>{value === 100 ? "构建完成" : "正在构建"}</span></header>
    <div role="progressbar" aria-label="构建进度" aria-valuenow={value} className={styles.circularGauge}>
      <AnimatedCircularProgressBar className={styles.gaugeArt} gaugePrimaryColor="var(--primary)" gaugeSecondaryColor="var(--border)" value={value} />
    </div>
    <button className={styles.smallAction} onClick={() => setValue((current) => current === 100 ? 35 : Math.min(100, current + 25))}>
      {value === 100 ? "重新构建" : "推进构建"}
    </button>
  </section>;
}

function ReleaseMeter() {
  const [value, setValue] = useState(48);
  return <section className={styles.demoPanel}>
    <header className={styles.demoHeader}><h2>工作区用量</h2><span className={styles.inlineStatus}>{value >= 80 ? "接近配额" : "用量正常"}</span></header>
    <Meter.Root value={value}>
      <div className={styles.demoHeader}><Meter.Label>存储使用率</Meter.Label><Meter.Value /></div>
      <Meter.Track className={styles.track}><Meter.Indicator className={styles.indicator} /></Meter.Track>
    </Meter.Root>
    <p className={styles.demoBodyText}>指标表示实际占用量。</p>
    <button className={styles.action} onClick={() => setValue((current) => current >= 84 ? 48 : 84)}>切换用量样本</button>
  </section>;
}

export const ecosystemExamples = {
  "animate-ui/accordion": RecreatedReleaseAccordion,
  "base-ui/meter": ReleaseMeter,
  "magic-ui/animated-circular-progress-bar": CircularProgressExample,
  "magic-ui/blur-fade": function BlurRelease({ animationActive }: { animationActive: boolean }) {
    return <section className={styles.motionStory}><span className={styles.inlineStatus}>最新发布</span><h2>更新记录</h2>
      {["组件文档已发布", "设计令牌已同步"].map((text, index) => animationActive
        ? <BlurFade key={text} className={styles.groupTile} delay={index * .16} direction={index ? "right" : "up"}>{text}</BlurFade>
        : <div key={text} className={styles.groupTile}>{text}</div>)}
    </section>;
  },
  "shadcn-ui/kbd": function KbdExample() {
    return <section className={styles.demoPanel}>
      <header className={styles.demoHeader}><h2>键盘操作</h2></header>
      <dl className={styles.shortcutList}>
        <dt>切换焦点</dt><dd><Kbd>Tab</Kbd></dd>
        <dt>反向切换</dt><dd><KbdGroup><Kbd>Shift</Kbd><span aria-hidden="true">+</span><Kbd>Tab</Kbd></KbdGroup></dd>
        <dt>关闭提示</dt><dd><Kbd>Esc</Kbd></dd>
      </dl>
    </section>;
  },
};
