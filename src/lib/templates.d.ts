/**
 * 创意脚本库模板（灵感库 / 一键应用脚本）
 * 对应数据库 Template 模型的种子数据。
 */
import type { Template } from "@prisma/client";
export interface TemplateSeed {
    category: string;
    platform: string;
    title: string;
    description: string;
    icon: string;
    color: string;
    inputs: {
        key: string;
        label: string;
        placeholder?: string;
        type?: "text" | "select";
        options?: string[];
    }[];
    exampleTags: string[];
}
export declare const TEMPLATE_SEEDS: TemplateSeed[];
export declare function templateSeedToDb(s: TemplateSeed): Omit<Template, "id" | "createdAt">;
