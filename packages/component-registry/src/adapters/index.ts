import { baseUi } from "./base-ui.ts";
import { cultUi } from "./cult-ui.ts";
import { magicUi } from "./magic-ui.ts";
import { motionPrimitives } from "./motion-primitives.ts";
import { radix } from "./radix.ts";
import { shadcn } from "./shadcn.ts";
import { ecosystemAdapters } from "./eco.ts";
import type { Adapter } from "./spec.ts";

export const adapters: readonly Adapter[] = [shadcn, radix, baseUi, magicUi, motionPrimitives, cultUi, ...ecosystemAdapters];
