"use client";

import { useState } from "react";

import { Marquee } from "../upstream/magic-ui--marquee";
import { AuroraText } from "../upstream/magic-ui--aurora-text";
import { AnimatedShinyText } from "../upstream/magic-ui--animated-shiny-text";
import { NumberTicker } from "../upstream/magic-ui--number-ticker";
import { Alert, AlertDescription, AlertTitle } from "../upstream/shadcn-ui--alert";
import { Badge } from "../upstream/shadcn-ui--badge";
import { Skeleton } from "../upstream/shadcn-ui--skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../upstream/shadcn-ui--table";
import styles from "../frame.module.css";

export function MarqueeExample({ animationActive }: { animationActive: boolean }) {
  const [reverse, setReverse] = useState(false);
  return <section className={styles.marqueeStage} data-playing={animationActive} data-reverse={reverse}>
    <header className={styles.demoHeader}><h2>设计活动</h2><button className={styles.smallAction} aria-pressed={reverse} onClick={() => setReverse(!reverse)}>反向滚动</button></header>
    <span className="sr-only">设计练习：结构、排版、动效和色彩。</span>
    <Marquee pauseOnHover repeat={2} aria-hidden="true">
      {[["结构", "图层规范"], ["排版", "标题对齐"], ["动效", "入场节奏"], ["色彩", "状态语义"]].map(([title, text]) =>
        <article className={styles.marqueeTile} key={title}><strong>{title}</strong><small>{text}</small></article>)}
    </Marquee>
  </section>;
}

export const additionalExamples = {
  "magic-ui/marquee": MarqueeExample,
  "magic-ui/animated-shiny-text": ({ animationActive }: { animationActive: boolean }) => <div className={styles.typographyEffect} data-playing={animationActive}>
    <h2><AnimatedShinyText shimmerWidth={64}>探索设计里的细节</AnimatedShinyText></h2><p>一道窄高光划过标题。</p></div>,
  "magic-ui/aurora-text": ({ animationActive }: { animationActive: boolean }) => <div className={styles.typographyEffect} data-playing={animationActive}>
    <h2><AuroraText speed={1.4}>晨光掠影，色彩在交汇</AuroraText></h2><p>蓝、紫、粉沿文字交替显现。</p></div>,
  "magic-ui/number-ticker": ({ animationActive }: { animationActive: boolean }) => <section className={styles.motionStory}><h2>资料整理进度</h2><p className={styles.typographyEffect} aria-label="已整理 128 项">
    <span aria-hidden="true" data-ticker>{animationActive ? <NumberTicker startValue={12} value={128} /> : 128}</span><small> 项已整理</small></p>
  </section>,
  "shadcn-ui/alert": () => <Alert className={styles.sample}>
    <AlertTitle>同步完成</AlertTitle><AlertDescription>所有项目已更新到最新版本。</AlertDescription>
  </Alert>,
  "shadcn-ui/badge": () => <div className={styles.buttonRow}>
    <Badge>已发布</Badge><Badge variant="secondary">草稿</Badge><Badge variant="outline">待审核</Badge>
  </div>,
  "shadcn-ui/skeleton": () => <div className={styles.sample} aria-label="加载占位符示例">
    <Skeleton className="h-10 w-10 rounded-full animate-none" />
    <Skeleton className="h-4 w-full animate-none" />
    <Skeleton className="h-4 w-2/3 animate-none" />
  </div>,
  "shadcn-ui/table": () => <Table aria-label="发布记录">
    <TableHeader><TableRow><TableHead>版本</TableHead><TableHead>状态</TableHead></TableRow></TableHeader>
    <TableBody><TableRow><TableCell>1.2</TableCell><TableCell>已发布</TableCell></TableRow>
      <TableRow><TableCell>1.3</TableCell><TableCell>待审核</TableCell></TableRow></TableBody>
  </Table>,
};
