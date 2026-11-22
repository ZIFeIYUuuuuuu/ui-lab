import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { grantRoot } from "../scanner/files.ts";
import { scanProject } from "../scanner/scanner.ts";
import { runDesignAnalysis } from "./design-workflow.ts";

export async function designCommand(args: string[]) {
  const { values } = parseArgs({ args, options: {
    project: { type: "string" }, selected: { type: "string" }, goal: { type: "string" }, type: { type: "string" },
  } });
  if (!values.project || !values.selected || !values.goal) {
    throw new Error("用法：pnpm agent design --project <目录> --selected '<相对文件#组件名>' --goal '<目标>' [--type card|button|drawer|dialog]");
  }
  const type = values.type;
  if (type !== undefined && type !== "card" && type !== "button" && type !== "drawer" && type !== "dialog") {
    throw new Error("组件类型须为 card、button、drawer 或 dialog。");
  }
  const signal = AbortSignal.timeout(240_000);
  const root = await grantRoot(resolve(values.project), signal);
  const report = await scanProject(root, "ui-lab-design-cli", signal);
  const result = await runDesignAnalysis(root, report, {
    projectId: report.projectId, componentId: values.selected, goal: values.goal, componentType: type,
  }, signal);
  console.log(JSON.stringify(result, null, 2));
}
