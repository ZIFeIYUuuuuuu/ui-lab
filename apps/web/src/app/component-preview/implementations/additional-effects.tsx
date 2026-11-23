"use client";

import { Marquee } from "../upstream/magic-ui--marquee";
import { AuroraText } from "../upstream/magic-ui--aurora-text";
import { AnimatedShinyText } from "../upstream/magic-ui--animated-shiny-text";
import { NumberTicker } from "../upstream/magic-ui--number-ticker";
import { Alert, AlertDescription, AlertTitle } from "../upstream/shadcn-ui--alert";
import { Badge } from "../upstream/shadcn-ui--badge";
import { Skeleton } from "../upstream/shadcn-ui--skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../upstream/shadcn-ui--table";
import styles from "../frame.module.css";

export function MarqueeExample({ motionEnabled }: { motionEnabled: boolean }) {
  return <div className={styles.marqueeStage} data-playing={motionEnabled}>
    <span className="sr-only">设计练习：结构、排版、动效和色彩。</span>
    <Marquee pauseOnHover repeat={3} aria-hidden="true">
      {["结构", "排版", "动效", "色彩"].map((caption) => <span className={styles.marqueeTile} key={caption}>{caption}</span>)}
    </Marquee>
  </div>;
}

export const additionalExamples = {
  "magic-ui/marquee": MarqueeExample,
  "magic-ui/animated-shiny-text": ({ motionEnabled }: { motionEnabled: boolean }) => <div className={styles.typographyEffect} data-playing={motionEnabled}>
    <AnimatedShinyText>探索细节</AnimatedShinyText></div>,
  "magic-ui/aurora-text": ({ motionEnabled }: { motionEnabled: boolean }) => <div className={styles.typographyEffect} data-playing={motionEnabled}>
    <AuroraText>晨光掠影</AuroraText></div>,
  "magic-ui/number-ticker": ({ motionEnabled }: { motionEnabled: boolean }) => <p className={styles.typographyEffect} aria-label="已整理 128 项">
    <span aria-hidden="true">{motionEnabled ? <NumberTicker value={128} /> : 128}</span><small> 项已整理</small>
  </p>,
  "shadcn-ui/alert": () => <Alert className={styles.sample}>
    <AlertTitle>同步完成</AlertTitle><AlertDescription>所有项目已更新到最新版本。</AlertDescription>
  </Alert>,
  "shadcn-ui/badge": () => <div className={styles.buttonRow}>
    <Badge>已发布</Badge><Badge variant="secondary">草稿</Badge><Badge variant="outline">待审核</Badge>
  </div>,
  "shadcn-ui/skeleton": () => <div className={styles.sample} aria-label="加载占位符示例">
    <Skeleton className="h-10 w-10 rounded-full motion-reduce:animate-none" />
    <Skeleton className="h-4 w-full motion-reduce:animate-none" />
    <Skeleton className="h-4 w-2/3 motion-reduce:animate-none" />
  </div>,
  "shadcn-ui/table": () => <Table aria-label="发布记录">
    <TableHeader><TableRow><TableHead>版本</TableHead><TableHead>状态</TableHead></TableRow></TableHeader>
    <TableBody><TableRow><TableCell>1.2</TableCell><TableCell>已发布</TableCell></TableRow>
      <TableRow><TableCell>1.3</TableCell><TableCell>待审核</TableCell></TableRow></TableBody>
  </Table>,
};
