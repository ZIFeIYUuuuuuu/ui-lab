import type { DesignPlan, DesignPlanSubject } from "./types";
export interface DesignPlanContext {
    hasReferenceImage: boolean;
    referenceAnchor?: string | null;
    productName?: string | null;
    productCategory?: string | null;
}
export interface VideoSubjectValidation {
    ok: boolean;
    missing: string[];
    question?: string;
    subject?: DesignPlanSubject;
}
export type SubjectMediaKind = "video" | "image";
export declare function normalizeDesignSubject(raw: unknown, context: DesignPlanContext): DesignPlanSubject | undefined;
export declare function requiresImagePlanSubject(plan: DesignPlan, context: DesignPlanContext): boolean;
export declare function validatePlanSubject(plan: DesignPlan, context: DesignPlanContext, mediaKind: SubjectMediaKind): VideoSubjectValidation;
export declare function validateVideoPlanSubject(plan: DesignPlan, context: DesignPlanContext): VideoSubjectValidation;
export declare function subjectLockText(subject: DesignPlanSubject | undefined): string | null;
