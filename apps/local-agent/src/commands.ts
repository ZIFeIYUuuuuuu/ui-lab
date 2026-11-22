import { collectDiagnostics } from "./diagnostics.ts";

const help = `UI Lab Local Agent

Usage
  pnpm agent --help    Show available commands
  pnpm agent doctor    Check Node.js, platform, and Codex on PATH
  pnpm agent serve         Start the loopback agent and issue a pairing code
  pnpm agent codex-check   Check Codex handshake and read-only policy (add --live for a synthetic turn)
  pnpm agent design --project <directory> --selected <path#component> --goal <goal>
`;

export function runCli(args: string[], io: Pick<Console, "log" | "error"> = console): number {
  const [command, ...rest] = args;

  if (args.length === 0 || (rest.length === 0 && ["--help", "-h", "help"].includes(command))) {
    io.log(help.trimEnd());
    return 0;
  }

  if (command === "doctor" && rest.length === 0) {
    const diagnostics = collectDiagnostics();

    io.log([
      "UI Lab Local Agent diagnostics",
      `Node.js: ${diagnostics.node} (${diagnostics.nodeSupported ? "supported" : "requires 24.9 or newer"})`,
      `Platform: ${diagnostics.platform}`,
      `Codex on PATH: ${diagnostics.codexOnPath ? "found" : "not found"}`,
      `Session: ${diagnostics.session.status} (doctor is a standalone check)`,
    ].join("\n"));

    return diagnostics.nodeSupported ? 0 : 1;
  }

  io.error("Unknown command or arguments. Run pnpm agent --help for usage.");
  return 2;
}
