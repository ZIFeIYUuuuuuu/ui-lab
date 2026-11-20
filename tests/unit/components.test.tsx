// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../../packages/ui/src/button";
import { Input } from "../../packages/ui/src/input";
import { Separator } from "../../packages/ui/src/separator";

afterEach(cleanup);

describe("Design System primitives", () => {
  it("uses a non-submitting button by default", () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    render(<form onSubmit={onSubmit}><Button>Run preview</Button></form>);
    const button = screen.getByRole("button", { name: "Run preview" });
    expect(button.getAttribute("type")).toBe("button");
    fireEvent.click(button);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("passes click handlers and disabled state to the native button", () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Apply</Button>);
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Apply" });
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("keeps the underlying link semantics when rendered as a child", () => {
    render(<Button asChild><a href="/projects">Projects</a></Button>);
    const link = screen.getByRole("link", { name: "Projects" });
    expect(link.getAttribute("href")).toBe("/projects");
    expect(link.hasAttribute("type")).toBe(false);
  });

  it("forwards labels, invalid state, and input changes", () => {
    render(<label>Project slug<Input aria-invalid="true" defaultValue="Invalid name" /></label>);
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Project slug" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(input, { target: { value: "project-name" } });
    expect(input.value).toBe("project-name");
  });

  it("exposes only semantic separators to accessibility APIs", () => {
    render(<><Separator /><Separator orientation="vertical" decorative={false} /></>);
    expect(screen.getByRole("presentation").hasAttribute("aria-orientation")).toBe(false);
    expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");
  });
});
