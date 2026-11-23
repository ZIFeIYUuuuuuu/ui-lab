import { expect, test } from "@playwright/test";
import { createFixtureProject } from "../fixtures/project";
import { startAgent } from "../../apps/local-agent/src/server/http";

test("homepage leads to all five modules and the real connection status", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "UI Lab", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "最近项目", level: 2, exact: true })).toBeVisible();
  await expect(page.getByText("暂无最近项目")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  const header = page.getByRole("banner");
  await expect(header.getByRole("link", { name: "本地代理未运行", exact: true })).toBeVisible();

  const navigation = page.getByRole("navigation", { name: "工作台" });
  for (const name of ["项目", "组件实验室", "设计知识库", "组件库", "设计实验"]) {
    const link = navigation.getByRole("link", { name, exact: true });
    await link.click();
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
    await expect(link).toHaveAttribute("aria-current", "page");
  }

  await navigation.getByRole("link", { name: "概览" }).click();
  await page.getByRole("link", { name: "前往连接" }).click();
  await expect(page).toHaveURL(/\/connect$/);
  await expect(page.getByRole("heading", { name: "本地代理未运行", exact: true })).toBeVisible();
  await expect(page.getByText("pnpm agent doctor", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile overview fits the viewport and offers a keyboard shortcut past navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "跳到主要内容" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflows).toBe(false);

  await page.getByRole("button", { name: "打开命令菜单" }).click();
  await expect(page.getByRole("dialog", { name: "跳转到页面" })).toBeVisible();
  await page.getByRole("button", { name: "关闭命令菜单" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("command menu searches and navigates with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const search = page.getByPlaceholder("搜索页面…");
  await expect(search).toBeFocused();

  await search.fill("no matching page");
  await expect(page.getByText("没有匹配的页面。")).toBeVisible();
  await search.fill("知识库");
  await expect(page.getByRole("option", { name: "设计知识库" })).toBeVisible();
  await search.press("Enter");
  await expect(page.getByRole("heading", { name: "设计知识库", level: 1 })).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("theme switches and persists across reloads", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const toggle = page.getByRole("button", { name: "切换明暗主题" });
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(248, 249, 246)");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("component previews expose real actions and keyboard interaction", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/component-lab");
  await page.getByRole("button", { name: "次要", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("已选 · 次要");
  await expect(page.getByRole("textbox", { name: /项目标识/ })).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("textbox", { name: "项目 ID" })).toBeDisabled();

  const select = page.getByRole("combobox", { name: "预览密度" });
  await select.press("Enter");
  await page.getByRole("option", { name: "紧凑" }).click();
  await expect(select).toHaveText("紧凑");
  const toggle = page.getByRole("switch", { name: "预览通知" });
  await toggle.press("Space");
  await expect(toggle).toBeChecked();
  await page.getByRole("tab", { name: "概览" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "设计令牌" })).toHaveAttribute("aria-selected", "true");

  const openDialog = page.getByRole("button", { name: "打开对话框" });
  await openDialog.press("Enter");
  const dialog = page.getByRole("dialog", { name: "预览对话框" });
  await expect(dialog).toHaveCSS("animation-name", "none");
  await expect(dialog.getByRole("button", { name: "完成" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(openDialog).toBeFocused();

  await page.getByRole("button", { name: "密度 · 宽松" }).press("ArrowDown");
  await page.getByRole("menuitemradio", { name: "紧凑" }).press("Enter");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(page.getByRole("button", { name: "密度 · 紧凑" })).toBeFocused();

  const help = page.getByRole("button", { name: "预览帮助" });
  await help.focus();
  await expect(help).toBeFocused();
  await expect(page.getByRole("tooltip", { name: "打开相关帮助" })).toBeVisible();
  await help.press("Enter");
  await expect(page.getByText("浮层可以展示与当前操作相关的简短说明。")).toBeVisible();
});


test("browser discovers, pairs, disconnects and revokes a real loopback Agent", async ({ page, baseURL }) => {
  const agent = await startAgent({ webOrigin: baseURL });
  try {
    await page.goto("/connect");
    await expect(page.getByRole("heading", { name: "本地代理运行中", exact: true })).toBeVisible();
    for (const action of ["断开连接", "撤销授权"]) {
      const pairing = agent.issueCode();
      if (!pairing) throw new Error("Unable to issue a pairing code.");
      await expect(page.getByRole("heading", { name: "等待配对" })).toBeVisible();
      await page.getByLabel("配对码").fill(pairing.code);
      await page.getByRole("button", { name: "配对" }).click();
      await expect(page.getByRole("heading", { name: "已连接", exact: true })).toBeVisible();
      if (action === "断开连接") {
        await page.context().setOffline(true);
        await expect(page.getByRole("heading", { name: "已断开", exact: true })).toBeVisible();
        await page.context().setOffline(false);
        await expect(page.getByRole("heading", { name: "已连接", exact: true })).toBeVisible();
      }
      await page.getByRole("button", { name: action, exact: true }).click();
      await expect(page.getByRole("heading", { name: action === "断开连接" ? "已断开" : "已撤销授权", exact: true })).toBeVisible();
    }
  } finally {
    await agent.stop();
  }
});

test("inspects a real temporary project in the browser and revokes access without changing it", async ({ page, baseURL }) => {
  test.setTimeout(115_000);
  const fixture = await createFixtureProject();
  const agent = await startAgent({ webOrigin: baseURL });
  const requireCodex = process.env.UI_LAB_LIVE_CODEX === "1";

  try {
    fixture.git("init", "-q");
    const before = await fixture.snapshot();
    const pairing = agent.issueCode();
    if (!pairing) throw new Error("Could not issue a pairing code.");

    await page.goto("/connect");
    await page.getByLabel("配对码").fill(pairing.code);
    const paired = page.waitForResponse((response) => response.url() === agent.url + "/v1/pair" && response.status() === 200);
    await page.getByRole("button", { name: "配对" }).click();
    const { token } = await (await paired).json();
    await expect(page.getByRole("heading", { name: "已连接", exact: true })).toBeVisible();

    const projects = page.getByRole("navigation", { name: "工作台" }).getByRole("link", { name: "项目", exact: true });
    await projects.click();
    await page.getByLabel("项目绝对路径").fill(fixture.path);
    await page.getByRole("button", { name: "授权目录" }).click();
    await expect(page.getByRole("heading", { name: "ui-lab-fixture", exact: true })).toBeVisible();
    await expect(page.getByText("…/project", { exact: true })).toBeVisible();
    await expect(page.getByText(fixture.path, { exact: true })).toHaveCount(0);

    const scanRequest = page.waitForResponse((response) => response.url() === agent.url + "/v1/projects/scan" && response.status() === 202);
    await page.getByRole("button", { name: "扫描项目" }).click();
    const { project } = await (await scanRequest).json();
    await expect(page.getByText("正在扫描项目", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "项目报告" })).toBeVisible();
    await expect(page.getByText("Next.js, React", { exact: true })).toBeVisible();
    if (requireCodex) {
      await expect(page.getByText("Codex 分析完成", { exact: true })).toBeVisible({ timeout: 95_000 });
      await expect(page.getByText(/Codex .* · (macos|linux|windows) · ui-lab-readonly/)).toBeVisible();
      await expect(page.getByText("扫描完成", { exact: true })).toBeVisible();
    }

    await page.getByRole("tab", { name: "路由" }).click();
    await expect(page.getByRole("region", { name: "识别到的路由" }).getByText("/products/[id]", { exact: true })).toBeVisible();

    await page.getByRole("tab", { name: "组件" }).click();
    await page.getByLabel("按组件名称搜索").fill("Button");
    const button = page.getByRole("button", { name: "Button", exact: true });
    await button.click();
    const details = page.getByRole("dialog", { name: "Button" });
    await expect(details).toContainText("src/components/Button.tsx");
    await expect(details).toContainText("label · 必填");
    await expect(details).toContainText("sm, lg");
    await expect(details).toContainText("/products/[id]");
    await expect(details.getByText("JSX 使用 2 次")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();

    await page.getByLabel("按组件名称搜索").fill("Box");
    await page.getByRole("combobox", { name: "组件类型" }).click();
    await page.getByRole("option", { name: "第三方组件", exact: true }).click();
    await expect(page.getByRole("button", { name: "Box", exact: true })).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("tab", { name: "设计令牌" }).click({ timeout: 5000 });
    await expect(page.getByRole("region", { name: "识别到的设计令牌" }).getByText("spacing.inset", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const tabBounds = await page.getByRole("tablist", { name: "报告栏目" }).boundingBox();
    const tokenBounds = await page.getByRole("region", { name: "识别到的设计令牌" }).boundingBox();
    expect(tabBounds!.y + tabBounds!.height).toBeLessThan(tokenBounds!.y);

    await page.getByRole("link", { name: "管理连接" }).click();
    await page.getByRole("button", { name: "撤销授权" }).click();
    await expect(page.getByRole("heading", { name: "已撤销授权", exact: true })).toBeVisible();
    await projects.click();
    await expect(page.getByRole("heading", { name: "连接本地代理" })).toBeVisible();
    await expect(page.getByText("ui-lab-fixture", { exact: true })).toHaveCount(0);

    const revoked = await fetch(agent.url + "/v1/projects/scan", {
      method: "POST",
      headers: {
        Origin: baseURL!, Authorization: `Bearer ${token}`,
        "X-UI-Lab-Client": "1", "Content-Type": "application/json",
      },
      body: JSON.stringify({ projectId: project.id }),
    });
    expect(revoked.status).toBe(401);
    expect(await fixture.snapshot()).toEqual(before);
  } finally {
    await agent.stop();
    await fixture.cleanup();
  }
});
