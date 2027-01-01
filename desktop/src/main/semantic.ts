import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import path from "node:path";
import { createInterface } from "node:readline";
import { lab, processEnvironment } from "./paths";

export class SemanticSearch {
  private worker?: ChildProcessWithoutNullStreams;
  private next = 0;
  private inflight = new Map<number, (scores: number[]) => void>();
  private idle?: ReturnType<typeof setTimeout>;
  ready = false;
  mode = "关键词 · 别名 · 标签";
  close() {
    clearTimeout(this.idle);
    this.worker?.kill();
    this.worker = undefined;
    this.ready = false;
    this.mode = "关键词 · 别名 · 标签";
    this.inflight.forEach((resolve) => resolve([]));
    this.inflight.clear();
  }
  start(documents: string[]) {
    clearTimeout(this.idle);
    this.idle = setTimeout(() => this.close(), 600000);
    if (this.worker) return;
    const worker = spawn(
      "node",
      [path.join(lab, "desktop/semantic/model.mjs")],
      { cwd: lab, env: processEnvironment(), stdio: "pipe" },
    );
    this.worker = worker;
    this.mode = "正在载入本机 E5 · 先显示关键词";
    const fail = () => {
      if (this.worker !== worker) return;
      this.close();
      this.mode = "E5 不可用 · 已切换关键词与别名，检查模型校验和及检索依赖";
    };
    worker.once("error", fail);
    worker.once("exit", fail);
    worker.stdin.on("error", fail);
    worker.stderr.resume();
    const lines = createInterface({ input: worker.stdout });
    lines.on("line", (line) => {
      if (this.worker !== worker) return;
      try {
        const row = JSON.parse(line);
        if (row.ready === documents.length) {
          this.ready = true;
          this.mode = "本机 E5 · 384 维 + 关键词与别名";
          return;
        }
        if (
          row.scores?.length === documents.length &&
          row.scores.every(Number.isFinite)
        )
          this.inflight.get(row.seq)?.(row.scores);
        else fail();
      } catch {
        fail();
      }
    });
    worker.stdin.write(JSON.stringify({ documents }) + "\n");
  }
  async query(query: string) {
    const worker = this.worker;
    if (!worker || !this.ready || !query) return [];
    const seq = ++this.next;
    return new Promise<number[]>((resolve) => {
      const timer = setTimeout(() => {
        this.inflight.delete(seq);
        resolve([]);
      }, 2500);
      this.inflight.set(seq, (scores) => {
        clearTimeout(timer);
        this.inflight.delete(seq);
        resolve(scores);
      });
      worker.stdin.write(JSON.stringify({ seq, query }) + "\n");
    });
  }
}
