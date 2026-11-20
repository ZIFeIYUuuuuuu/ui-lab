import { describe, expect, it } from "vitest";
import { isImeCompositionKey } from "../../packages/ui/src/ime-composition";
import { cn } from "../../packages/ui/src/utils";

describe("Design System helpers", () => {
  it("merges conditional Tailwind classes and gives later conflicting classes precedence", () => {
    expect(cn("p-2", ["text-sm"], { hidden: false }, "p-4")).toBe("text-sm p-4");
  });

  it.each([
    { isComposing: true },
    { keyCode: 229 },
    { nativeEvent: { isComposing: true } },
    { nativeEvent: { keyCode: 229 } },
  ])("recognizes composition input %j", (event) => {
    expect(isImeCompositionKey(event)).toBe(true);
  });

  it("lets ordinary keyboard input through", () => {
    expect(isImeCompositionKey({ key: "Escape" })).toBe(false);
  });
});
