import { expect, it, vi } from "vitest";
import type { ProjectInspection } from "../../packages/contracts/src/index";
import { startAgent } from "../../apps/local-agent/src/server/http";
import { createFixtureProject } from "../fixtures/project";

it.skipIf(process.env.UI_LAB_LIVE_CODEX !== "1")("scans an isolated project through the real Agent and Codex, then revokes it", async () => {
  const fixture = await createFixtureProject();
  const origin = "http://127.0.0.1:3000";
  const agent = await startAgent({ port: 0 });
  let token: string | undefined;
  try {
    fixture.git("init", "-q");
    const before = await fixture.snapshot();

    function call(path: string, method = "GET", body?: object) {
      const headers: Record<string, string> = { Origin: origin, "X-UI-Lab-Client": "1" };
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body) headers["Content-Type"] = "application/json";
      return fetch(agent.url + path, { method, headers, body: body && JSON.stringify(body) });
    }

    const code = agent.issueCode()?.code;
    const paired = await call("/v1/pair", "POST", { code });
    expect(paired.status).toBe(200);
    token = (await paired.json()).token;

    const authorized = await call("/v1/projects/authorize", "POST", { directory: fixture.path });
    expect(authorized.status).toBe(201);
    const { project } = await authorized.json() as ProjectInspection;
    expect((await call("/v1/projects/scan", "POST", { projectId: project.id })).status).toBe(202);

    const inspection = await vi.waitFor(async () => {
      const response = await call("/v1/projects");
      expect(response.status).toBe(200);
      const [record] = await response.json() as ProjectInspection[];
      expect(record?.project.status).toBe("completed");
      return record;
    }, { timeout: 100_000, interval: 300 });

    expect(inspection.report?.codex).toMatchObject({
      status: "completed", permissionProfile: "ui-lab-readonly", summary: expect.stringMatching(/Next\.js|React/),
    });
    expect(inspection.report?.routes).toHaveLength(3);
    expect(inspection.report?.components.some((component) => component.name === "Button" && component.kind === "custom")).toBe(true);
    expect(inspection.report?.tokens.length).toBeGreaterThan(0);
    expect(await fixture.snapshot()).toEqual(before);

    expect((await call("/v1/revoke", "POST")).status).toBe(204);
    expect((await call("/v1/projects", "GET")).status).toBe(401);
    expect((await call("/v1/projects/scan", "POST", { projectId: project.id })).status).toBe(401);
  } finally {
    await agent.stop();
    await fixture.cleanup();
  }
}, 110_000);
