import { createInterface } from "node:readline";
import { startAgent } from "./http.ts";

export async function serve(webOrigin: string | undefined, port: number | undefined) {
  const agent = await startAgent({ webOrigin, port });
  console.log(`UI Lab 本地代理正在监听 ${agent.url}`);

  function printCode() {
    const pairing = agent.issueCode();
    if (!pairing) {
      console.log("已有活跃会话。请先断开或撤销授权，再生成新配对码。");
      return;
    }
    console.log(`配对码：${pairing.code}（有效期至 ${new Date(pairing.expiresAt).toLocaleTimeString("zh-CN")}）`);
  }

  printCode();
  const terminal = process.stdin.isTTY ? createInterface({ input: process.stdin }) : undefined;
  if (terminal) console.log("输入 pair 获取新码、revoke 撤销授权，或 stop 停止代理。");

  const stop = () => {
    terminal?.close();
    process.off("SIGINT", stop);
    process.off("SIGTERM", stop);
    void agent.stop();
  };
  terminal?.on("line", (line) => {
    switch (line.trim()) {
      case "pair": return printCode();
      case "revoke":
        agent.revoke();
        console.log("已撤销授权。");
        break;
      case "stop": return stop();
      default: console.log("可用命令：pair、revoke、stop");
    }
  });
  terminal?.on("SIGINT", stop);
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}
