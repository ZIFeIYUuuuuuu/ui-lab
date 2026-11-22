import { expect, test } from "vitest";
import { connectDesignCodex } from "../../apps/local-agent/src/codex/design-connection.ts";

test.skipIf(process.env.UI_LAB_LIVE_CODEX !== "1")("Codex discovers and calls real MCP tools and reconnects after process failure", async () => {
  const signal = AbortSignal.timeout(100_000);
  const connect = () => connectDesignCodex({}, signal);
  const initial = await connect();
  try {
    expect(initial.names).toHaveLength(7);
    const card = await initial.call("get_component", { componentId: "shadcn-ui/card" });
    expect(card).toMatchObject({ structuredContent: { ok: true, data: { id: "shadcn-ui/card" } } });
    const search = await initial.call("search_components", { query: "shadcn-ui/card", limit: 3 });
    expect(search).toMatchObject({ structuredContent: { ok: true, data: { results: [
      expect.objectContaining({ componentId: "shadcn-ui/card" }), expect.anything(), expect.anything(),
    ] } } });
    const recipe = await initial.call("get_design_recipe", { recipeId: "recipe/book-card-spacing-depth" });
    expect(recipe).toMatchObject({ structuredContent: { ok: true, data: { recipeId: "recipe/book-card-spacing-depth" } } });
    const status = await initial.audit();
    const started = status.find(({ event }) => event === "initialized");
    expect(started?.tools).toHaveLength(7);
    expect(status.some(({ name, success }) => name === "get_design_recipe" && success === true)).toBe(true);
    if (typeof started?.pid !== "number") throw new Error("Missing MCP process ID.");
    process.kill(started.pid, "SIGTERM");
    const failure = await initial.call("get_component", { componentId: "shadcn-ui/card" }, AbortSignal.timeout(8_000))
      .catch((error: Error) => ({ isError: true, transportError: error.message }));
    expect(failure.isError).toBe(true);
  } finally {
    await initial.close();
  }
  const recovered = await connect();
  try {
    expect(recovered.names).toHaveLength(7);
    expect(await recovered.call("get_component", { componentId: "shadcn-ui/card" }))
      .toMatchObject({ structuredContent: { ok: true, data: { id: "shadcn-ui/card" } } });
  } finally {
    await recovered.close();
  }
}, 110_000);
