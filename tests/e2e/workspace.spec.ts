import { expect, test } from "@playwright/test";
import { startAgent } from "../../apps/local-agent/src/server/http";

test("homepage leads to all five modules and the real connection status", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "UI Lab", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recent projects", level: 2, exact: true })).toBeVisible();
  await expect(page.getByText("No recent projects")).toBeVisible();
  const header = page.getByRole("banner");
  await expect(header.getByRole("link", { name: "Agent not running", exact: true })).toBeVisible();

  const navigation = page.getByRole("navigation", { name: "Workspace" });
  for (const name of ["Projects", "Component Lab", "Design Knowledge", "Component Libraries", "Experiments"]) {
    const link = navigation.getByRole("link", { name, exact: true });
    await link.click();
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
    await expect(link).toHaveAttribute("aria-current", "page");
  }

  await navigation.getByRole("link", { name: "Overview" }).click();
  await page.getByRole("link", { name: "View connection setup" }).click();
  await expect(page).toHaveURL(/\/connect$/);
  await expect(page.getByRole("heading", { name: "Agent not running", exact: true })).toBeVisible();
  await expect(page.getByText("pnpm agent doctor", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile overview fits the viewport and offers a keyboard shortcut past navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflows).toBe(false);

  await page.getByRole("button", { name: "Open command menu" }).click();
  await expect(page.getByRole("dialog", { name: "Go to page" })).toBeVisible();
  await page.getByRole("button", { name: "Close command menu" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("command menu searches and navigates with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const search = page.getByPlaceholder("Search pages…");
  await expect(search).toBeFocused();

  await search.fill("no matching page");
  await expect(page.getByText("No matching commands.")).toBeVisible();
  await search.fill("knowledge");
  await expect(page.getByRole("option", { name: "Design Knowledge" })).toBeVisible();
  await search.press("Enter");
  await expect(page.getByRole("heading", { name: "Design Knowledge", level: 1 })).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("theme switches and persists across reloads", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const toggle = page.getByRole("button", { name: "Toggle color theme" });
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
  await page.getByRole("button", { name: "Secondary", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Selected · Secondary");
  await expect(page.getByRole("textbox", { name: /Project slug/ })).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("textbox", { name: "Project ID" })).toBeDisabled();

  const select = page.getByRole("combobox", { name: "Preview density" });
  await select.press("Enter");
  await page.getByRole("option", { name: "Compact" }).click();
  await expect(select).toHaveText("Compact");
  const toggle = page.getByRole("switch", { name: "Preview notifications" });
  await toggle.press("Space");
  await expect(toggle).toBeChecked();
  await page.getByRole("tab", { name: "Overview" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Tokens" })).toHaveAttribute("aria-selected", "true");

  const openDialog = page.getByRole("button", { name: "Open dialog" });
  await openDialog.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Preview dialog" });
  await expect(dialog).toHaveCSS("animation-name", "none");
  await expect(dialog.getByRole("button", { name: "Done" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(openDialog).toBeFocused();

  await page.getByRole("button", { name: "Density · Comfortable" }).press("ArrowDown");
  await page.getByRole("menuitemradio", { name: "Compact" }).press("Enter");
  await expect(page.getByRole("button", { name: "Density · Compact" })).toBeVisible();

  const help = page.getByRole("button", { name: "Preview help" });
  await help.focus();
  await expect(page.getByRole("tooltip", { name: "Open contextual help" })).toBeVisible();
  await help.press("Enter");
  await expect(page.getByText("Popovers can hold short contextual content.")).toBeVisible();
});


test("browser discovers, pairs, disconnects and revokes a real loopback Agent", async ({ page, baseURL }) => {
  const agent = await startAgent({ webOrigin: baseURL });
  try {
    await page.goto("/connect");
    await expect(page.getByRole("heading", { name: "Agent running", exact: true })).toBeVisible();
    for (const action of ["Disconnect", "Revoke authorization"]) {
      const pairing = agent.issueCode();
      if (!pairing) throw new Error("Unable to issue a pairing code.");
      await expect(page.getByRole("heading", { name: "Awaiting pairing" })).toBeVisible();
      await page.getByLabel("Pairing code").fill(pairing.code);
      await page.getByRole("button", { name: "Pair Agent" }).click();
      await expect(page.getByRole("heading", { name: "Connected", exact: true })).toBeVisible();
      if (action === "Disconnect") {
        await page.context().setOffline(true);
        await expect(page.getByRole("heading", { name: "Disconnected", exact: true })).toBeVisible();
        await page.context().setOffline(false);
        await expect(page.getByRole("heading", { name: "Connected", exact: true })).toBeVisible();
      }
      await page.getByRole("button", { name: action, exact: true }).click();
      await expect(page.getByRole("heading", { name: action === "Disconnect" ? "Disconnected" : "Authorization revoked", exact: true })).toBeVisible();
    }
  } finally {
    await agent.stop();
  }
});
