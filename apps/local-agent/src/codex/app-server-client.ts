import { createInterface } from "node:readline";
import type { Readable, Writable } from "node:stream";
import type { CodexMethod, CodexNotification } from "./protocol.ts";
import { asRecord } from "./protocol.ts";

export class AppServerClient {
  private nextId = 1;
  private failure?: Error;
  private readonly pending = new Map<number, { resolve: (data: unknown) => void; reject: (error: Error) => void }>();
  private readonly listeners = new Set<(event: CodexNotification) => void>();
  private readonly lines;
  private readonly input: Writable;

  constructor(input: Writable, output: Readable) {
    this.input = input;
    this.lines = createInterface({ input: output, crlfDelay: Infinity });
    this.lines.on("line", (line) => this.receive(line));
    this.lines.on("close", () => this.close(new Error("Codex App Server ended its output stream.")));
    input.on("error", () => this.close(new Error("Codex App Server input closed.")));
    output.on("error", () => this.close(new Error("Codex App Server output failed.")));
  }

  private send(message: object) {
    if (this.failure) throw this.failure;
    this.input.write(JSON.stringify(message) + "\n");
  }

  private receive(line: string) {
    if (this.failure || !line.trim()) return;
    try {
      if (line.length > 1_048_576) throw new Error();
      const message = asRecord(JSON.parse(line));
      if (!message) throw new Error();
      if (typeof message.method === "string") {
        if (typeof message.id === "number" || typeof message.id === "string") {
          this.send({ id: message.id, error: { code: -32601, message: "UI Lab does not grant server tool requests." } });
          return;
        }
        for (const listener of this.listeners) listener({ method: message.method, params: message.params });
      } else if (typeof message.id === "number") {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if ("result" in message) pending.resolve(message.result);
        else pending.reject(new Error("Codex App Server rejected a protocol request."));
      }
    } catch {
      this.close(new Error("Codex App Server returned invalid data."));
    }
  }

  request<M extends keyof CodexMethod>(method: M, params: CodexMethod[M]["params"], signal: AbortSignal): Promise<CodexMethod[M]["result"]> {
    if (this.failure) return Promise.reject(this.failure);
    if (signal.aborted) return Promise.reject(signal.reason);

    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      const cancel = () => {
        this.pending.delete(id);
        reject(signal.reason);
      };
      const cleanup = () => signal.removeEventListener("abort", cancel);
      signal.addEventListener("abort", cancel, { once: true });
      this.pending.set(id, {
        resolve: (result) => {
          cleanup();
          resolve(result as CodexMethod[M]["result"]);
        },
        reject: (error) => {
          cleanup();
          reject(error);
        },
      });
      try {
        this.send({ id, method, params });
      } catch (error) {
        this.pending.delete(id);
        cleanup();
        reject(error);
      }
    });
  }

  initialized() {
    this.send({ method: "initialized" });
  }

  subscribe(listener: (event: CodexNotification) => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  close(error: Error) {
    if (this.failure) return;
    this.failure = error;
    this.lines.close();
    for (const pending of this.pending.values()) pending.reject(error);
    this.pending.clear();
    this.listeners.clear();
  }
}
