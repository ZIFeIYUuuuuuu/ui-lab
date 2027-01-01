import { sha } from "./paths";
export const byIdScope = ({
  scope,
  selector,
  refs,
}: {
  scope?: string;
  selector: string;
  refs: string[];
}) => scope ?? "u" + sha([selector, ...refs].join("\n")).slice(0, 10);
