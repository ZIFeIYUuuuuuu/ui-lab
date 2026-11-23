"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@ui-lab/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@ui-lab/ui/dialog";
import { componentPath, type Entry } from "./model";

const values = (items: string[]) => items.length ? items.join(" · ") : "未标注";
const motion = new Set(["spring", "fade", "scale", "slide", "stagger", "layout-transition", "border-animation"]);

export function Comparison({ entries, stack, pathSuffix }: { entries: Entry[]; stack?: string; pathSuffix: string }) {
  const minimum = Math.min(...entries.map(({ dependencies }) => dependencies.length));
  const fields: [string, (entry: Entry) => ReactNode][] = [
    ["类型", (entry) => entry.category],
    ["视觉标签", (entry) => values(entry.visual)],
    ["布局、圆角、阴影", (entry) => {
      const captured = entry.visual.filter((tag) => /layout|border|radius|shadow|depth/u.test(tag));
      return captured.length ? values(captured) : "Registry 未记录具体布局、圆角或阴影";
    }],
    ["交互能力", (entry) => values(entry.interaction)],
    ["动画", (entry) => values([...new Set([...entry.capabilities, ...entry.interaction, ...entry.visual])].filter((tag) => motion.has(tag)))],
    ["Props", (entry) => entry.props ? (entry.props.length ? entry.props.join(" · ") : "已记录 0 项") : "未核实"],
    ["已记录依赖", (entry) => <>{entry.dependencies.length} 项{entry.dependencies.length === minimum ? " · 并列或最少" : ""}
      {entry.dependencies.length > 0 && <p className="mt-1 break-words text-xs">{values(entry.dependencies)}</p>}</>],
    ["技术栈", (entry) => values([entry.framework, ...entry.styling])],
    ["适配依据", (entry) => stack ? ([entry.framework, ...entry.styling].includes(stack) ? `包含 ${stack}` : `未声明 ${stack}`) : "项目技术栈尚未知"],
    ["许可证", (entry) => <>{entry.license} · {entry.licenseStatus}{entry.libraryLicenseStatus !== entry.licenseStatus && <p className="mt-1 text-xs">库级：{entry.libraryLicenseStatus}</p>}{entry.restriction && <p className="mt-1 text-xs">{entry.restriction}</p>}</>],
    ["源码", (entry) => entry.sourceAccess === "allowed" ? "可读取" : "仅元数据"],
    ["预览", (entry) => entry.adapted ? "官方 Demo · 站内适配预览" : entry.demo
      ? <a className="underline" href={entry.demo} target="_blank" rel="noreferrer">打开官方 Demo</a> : "预览不可用"],
  ];
  return (
    <Dialog>
      <DialogTrigger asChild><Button disabled={entries.length < 2}>比较组件</Button></DialogTrigger>
      <DialogContent className="max-h-[90dvh] sm:max-w-[min(96vw,70rem)]">
        <DialogTitle>组件比较</DialogTitle>
        <DialogDescription>比较 Registry 已记录的差异。完整的项目适配还需核对项目依赖。</DialogDescription>
        <div className="overflow-x-auto rounded-lg border border-border" tabIndex={0} aria-label="横向滚动查看比较">
          <table className="w-full min-w-[36rem] table-fixed text-left text-sm">
            <thead className="bg-muted">
              <tr><th scope="col" className="w-28 p-3">维度</th>{entries.map((entry) => (
                <th scope="col" className="break-words p-3" key={entry.id}>
                  <Link className="underline" href={componentPath(entry.id) + pathSuffix}>{entry.name}</Link>
                  <p className="mt-1 font-normal text-muted-foreground">{entry.library}</p>
                </th>
              ))}</tr>
            </thead>
            <tbody>{fields.map(([label, render]) => <tr className="border-t border-border" key={label}>
              <th scope="row" className="bg-muted/50 p-3 align-top font-medium">{label}</th>
              {entries.map((entry) => <td className="break-words p-3 align-top" key={entry.id}>{render(entry)}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
