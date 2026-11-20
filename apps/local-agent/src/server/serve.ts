import { createInterface } from "node:readline";
import { startAgent } from "./http.ts";

export async function serve(webOrigin: string | undefined, port: number | undefined) {
  const agent = await startAgent({ webOrigin, port });
  console.log(`UI Lab Local Agent listening at ${agent.url}`);

  function printCode() {
    const pairing = agent.issueCode();
    if (!pairing) {
      console.log("A session is active. Disconnect or revoke it before pairing again.");
      return;
    }
    console.log(`Pairing code: ${pairing.code} (expires at ${pairing.expiresAt})`);
  }

  printCode();
  const terminal = process.stdin.isTTY ? createInterface({ input: process.stdin }) : undefined;
  if (terminal) console.log("Type pair for a fresh code, revoke to cancel access, or stop to exit.");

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
        console.log("Access revoked.");
        break;
      case "stop": return stop();
      default: console.log("Commands: pair, revoke, stop");
    }
  });
  terminal?.on("SIGINT", stop);
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}
