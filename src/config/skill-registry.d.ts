/**
 * Skill Registry — predefined AI generation skills/templates.
 * Ported from Python skill_registry.py.
 * 文案与生产 skill_registry.py 逐字对齐(中文技能集,保留 Seedance/Instagram/YouTube/Logo/UGC/AI 等专有名词);
 * engine 标记也来自生产:带 engine 的技能是"先分析出方案、确认后出图"的两步门技能,发送走对话 Agent,不直出图。
 */
export interface Skill {
    id: string;
    category: string;
    name: string;
    prompt: string;
    enabled: boolean;
    description?: string;
    icon?: string;
    /** 生产同源引擎标记:social=两步门走对话 Agent(先方案确认再出图);ecommerce=确定性套图管线(/api/skills/[id]/generate) */
    engine?: string;
    /** 点选后的引导语(composer 占位符)。engine 技能点选不再把 prompt 灌输入框,用这句话教用户下一步发什么 */
    guide?: string;
    /** 成套技能的槽位清单(直通模式据此组 brief)。⚠️必须与 planAmazonSet 的 label 逐项一致,
     *  有测试守着(skill-utils.test.ts) —— 上一车就踩过"文案说7张、实现出9张"的漂移。 */
    setSlots?: string[];
    /** Skills that execute in a dedicated workspace must route there instead of being sent to the canvas agent. */
    workspace?: "video-studio";
    /** Exact filesystem resource loaded by the official DSH runtime, when any. */
    runtimeResource?: string;
    /** Human-controlled version marker for the imported runtime resource. */
    runtimeVersion?: string;
    /** Auditable upstream source for imported community Skills. */
    source?: {
        repository: string;
        commit: string;
        license: string;
    };
}
export declare const SKILLS: Skill[];
/** Get all enabled skills */
export declare function getEnabledSkills(): Skill[];
/** Get skills by category */
export declare function getSkillsByCategory(category: string): Skill[];
/** Get all skill categories */
export declare function getCategories(): {
    id: string;
    name: string;
    count: number;
}[];
/** Get a specific skill by ID */
export declare function getSkill(id: string): Skill | undefined;
