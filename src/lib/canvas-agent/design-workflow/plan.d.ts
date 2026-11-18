import { type DesignPlan, type DesignPlanStep } from "./types";
import { type DesignPlanContext } from "./subject";
export declare const DESIGN_PROMPT_VERSION = "canvas-design-v1";
export declare const DESIGN_PLAN_MAX_STEPS = 24;
export declare const DESIGN_PLAN_MAX_SHOTS = 20;
export declare function normalizeDesignPlan(args: Record<string, unknown>, context?: DesignPlanContext): DesignPlan;
export declare function initialStepStatus(step: DesignPlanStep): "ready" | "pending";
