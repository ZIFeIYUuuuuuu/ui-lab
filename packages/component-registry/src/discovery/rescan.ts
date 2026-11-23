import { adapters } from "../adapters/index.ts";
import { scanSource } from "./repository-scanner.ts";

export async function rescanRegisteredSource(id: string) {
  const adapter = adapters.find((entry) => entry.id === id);
  if (!adapter) return undefined;
  const result = await scanSource(adapter);
  return {
    commit: result.commit, checkedAt: result.checkedAt, discovered: result.items.length,
    verified: result.items.filter(({ status }) => status === "verified").length,
    pending: result.items.filter(({ status }) => status === "pending").length,
  };
}
