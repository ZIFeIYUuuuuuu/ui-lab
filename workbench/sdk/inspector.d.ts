export type InspectedTarget = {
  role: string;
  tag: string;
  selector: string;
  label: string;
  parts: Record<string, string>;
  motionSlot?: string;
  groupKind?: string;
  controls: { inputs: number; buttons: number; links: number };
  inside: string[];
  ancestors: string[];
  auth: boolean;
};
export function identify(node: Element, depth?: number): string;
export const labelFor: Record<string, string>;
export function inspect(
  structureOnly?: boolean,
): Map<HTMLElement, InspectedTarget>;
export function inspectStudio(project: string, origin: string): void;
