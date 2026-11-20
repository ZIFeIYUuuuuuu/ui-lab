import type { AppServerClient } from "./app-server-client.ts";
import { asRecord } from "./protocol.ts";

const maxText = 16_384;

export function watchTurn(client: AppServerClient, threadId: string, onProgress?: () => void) {
  const text = new Map<string, string>();
  let finished: { id: string; status: string } | undefined;
  let invalid = false;
  let textLength = 0;
  let wake: () => void;
  const changed = new Promise<void>((resolve) => { wake = resolve; });

  const unsubscribe = client.subscribe(({ method, params }) => {
    const event = asRecord(params);
    if (event?.threadId !== threadId) return;
    if (method === "item/agentMessage/delta" && typeof event.delta === "string" && typeof event.itemId === "string") {
      textLength += event.delta.length;
      if (textLength > maxText) {
        invalid = true;
        wake();
        return;
      }
      text.set(event.itemId, (text.get(event.itemId) ?? "") + event.delta);
      onProgress?.();
    }
    if (method === "turn/completed") {
      const turn = asRecord(event.turn);
      if (typeof turn?.id !== "string" || typeof turn.status !== "string") invalid = true;
      else finished = { id: turn.id, status: turn.status };
      wake();
    }
  });

  return {
    unsubscribe,
    async result(turnId: string, exited: Promise<void>, signal: AbortSignal) {
      signal.throwIfAborted();
      let cancel!: () => void;
      const aborted = new Promise<never>((_, reject) => {
        cancel = () => reject(signal.reason);
        signal.addEventListener("abort", cancel, { once: true });
      });
      try {
        await Promise.race([
          changed,
          aborted,
          exited.then(() => { throw new Error("Codex App Server exited during analysis."); }),
        ]);
      } finally {
        signal.removeEventListener("abort", cancel);
      }
      if (invalid || finished?.id !== turnId || finished.status !== "completed") {
        throw new Error("Codex did not complete the read-only turn.");
      }
      const lastMessage = Array.from(text.values()).at(-1);
      if (!lastMessage) throw new Error("Codex returned no analysis text.");
      return lastMessage;
    },
  };
}
