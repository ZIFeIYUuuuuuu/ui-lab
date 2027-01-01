import type { State } from "../shared/contracts";
import { loadModule, type Lab } from "./lab";
import type { Stage } from "./stage";
import { methods } from "./materials";
export async function openDemo(
  id: string,
  s: State,
  lab: Lab,
  stage: Stage,
  busy: boolean,
  notify: (text: string) => void,
) {
  const method = methods.find((m) => m.id === id || m.id + "/compare" === id);
  const item = method
    ? {
        id: id,
        name: method.title,
        demo: id.endsWith("/compare") ? method.compare : method.demo,
      }
    : lab.catalog.find((row) => row.id === id);
  if (!item?.demo || busy || s.picking || (s.active && s.server !== "ready"))
    throw Error("示例不可用，请等待项目启动并结束拾取或生成");
  const module = await loadModule<{
    compileDemo: (entry: string) => Promise<{ url: string; close(): void }>;
  }>("server/desktop-demo.mjs");
  notify("正在编译 · " + item.name);

  const demo = await module.compileDemo(item.demo);
  try {
    await stage.add("demo", demo.url);
    s.compare = false;
    s.demo = item.id;
    s.notice = null;
    stage.layout();
  } catch (error) {
    stage.remove("demo");
    demo.close();
    s.demo = null;
    stage.layout();
    throw error;
  }

  return demo;
}
