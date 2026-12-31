import {verify,center} from "./browser.mjs";
import {expect} from "@playwright/test";
import assert from "node:assert/strict";

async function checkAssets(frame,expected) {
  await frame.locator("body:not(.loading)").waitFor();
  const count = await frame.locator("#root").evaluate(async root=>{
    const urls = new Set([...root.querySelectorAll('[style*="background-image"]')].map(element=>getComputedStyle(element).backgroundImage.match(/url\(["']?(.+?)["']?\)/)?.[1]).filter(Boolean));
    const sizes = await Promise.all([...urls].map(async url => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image.naturalWidth;
    }));
    return sizes.filter(width=>width>0).length;
  });
  assert.equal(count,expected);
}

await verify({
  "gallery/cd-portal":async(page,frame,mode)=>{
    await checkAssets(frame,6);
    const trigger=frame.locator("a[data-tooltip]");
    const gallery=frame.locator(".gallery");
    const image=gallery.locator(".tooltip__img");
    const wait=async ms=>page.waitForTimeout(mode==="narrow"?90:ms);
    if(mode==="narrow") await trigger.press("Enter");
    else {
      await trigger.hover();
      await wait(1310);
      await expect(frame.locator(".tooltip__img--current .tooltip__img-inner")).toBeVisible();
      await trigger.click();
    }
    await expect(image).toHaveCount(1);
    await wait(1260);
    await frame.getByLabel("Study 5").click();
    await expect(image.locator(".tooltip__img-inner")).toHaveAttribute("style",/5\.webp/);
    await image.click();
    await expect(gallery).toHaveClass(/gallery--fullscreen/);
    await wait(820);
    await page.keyboard.press("ArrowLeft");
    await expect(image.locator(".tooltip__img-inner")).toHaveAttribute("style",/4\.webp/);
    await page.keyboard.press("Escape");
    await expect(gallery).not.toHaveClass(/gallery--fullscreen/);
    await wait(870);
    await frame.locator(".back").click();
    await expect(image).toHaveCount(0);
    await expect(frame.locator(".content")).not.toHaveClass(/content--open/);
  },
  "shared-transition/cd-image-to-content":async(page,frame,mode)=>{
    await checkAssets(frame,45);
    const main=frame.locator("main");
    const panel=frame.locator(".content--current");
    const [left,top]=await center(main);
    await page.mouse.move(left,top);
    await page.mouse.wheel(0,165);
    await expect.poll(()=>main.evaluate(node=>node.scrollTop)).toBeGreaterThan(30);
    const second=frame.locator(".preview__img-wrap").nth(1);
    await second.scrollIntoViewIfNeeded();
    await page.waitForTimeout(820);
    await second.press("Enter");
    await expect(panel.locator(".preview__img")).toHaveCount(1);
    await expect(panel.locator(".content__title")).toContainText("Batholith");
    const back=frame.locator(".action--back");
    await expect(back).toBeFocused();
    const before=await main.evaluate(node=>node.scrollTop);
    await back.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(second.locator(".preview__img")).toHaveCount(1);
    assert(Math.abs(await main.evaluate(node=>node.scrollTop)-before)<2);
    if(mode==="card") {
      await second.press("Enter");
      await expect(panel.locator(".preview__img")).toHaveCount(1);
      await expect(back).toBeFocused();
      await back.click();
      await expect(panel).toHaveCount(0);
    }
  },
  "scroll-reveal/cd-stack-motion":async(page,frame,mode)=>{
    await checkAssets(frame,10);
    const main=frame.locator("main");
    const [left,top]=await center(main);
    await page.mouse.move(left,top);
    const start=await main.evaluate(node=>node.scrollTop);
    await page.mouse.wheel(0,125);
    await expect.poll(()=>main.evaluate(node=>node.scrollTop)).toBeGreaterThan(start);
    for (const index of [1,2,0]) {
      const button=frame.getByRole("button").nth(index);
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed","true");
      await page.waitForTimeout(mode==="narrow"?100:830);
      const content=frame.locator(".content").nth(index);
      await expect(content).toHaveCSS("opacity","1");
      const visible=await content.locator(".card").evaluateAll(nodes=>nodes.filter(node=>{
        const rect=node.getBoundingClientRect();
        return rect.bottom>10 && rect.top<innerHeight-10 && rect.right>10 && rect.left<innerWidth-10;
      }).length);
      assert(visible>1,"No visible formation");
    }
  }
});
