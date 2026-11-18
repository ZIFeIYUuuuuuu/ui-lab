/** 喂给大脑的默认历史窗口(条)。40 条 ≈ 20 个来回,够它记住方案与已建模型,又不至于把上下文撑爆。 */
export declare const CAD_CHAT_WINDOW = 40;
/**
 * 调用方 limit 的硬上界。没有它,`getCadChat(pid, 999999)` 就是一次全表扫描 ——
 * 「窗口」只有在**没人能绕开**的时候才是窗口。
 */
export declare const CAD_CHAT_MAX_WINDOW = 200;
export interface CadChatTurn {
    id: string;
    role: "user" | "assistant";
    /** text=正文;step=思考链上的一步(方案登记就是它,确认门靠它认证据) */
    kind: "text" | "step";
    /** kind=step 时的步骤名 */
    step?: string;
    content: string;
    /** 这条消息关联的模型(建成/改参数时回填),纯展示用 */
    cadModelId?: string;
    createdAt: string;
}
/** 追加时由调用方给出的部分:id 与 createdAt 由库生成 */
export type CadChatTurnInput = Pick<CadChatTurn, "role" | "kind" | "content"> & Partial<Pick<CadChatTurn, "step" | "cadModelId">> & {
    userId?: string;
};
/**
 * 追加一条消息。**永不抛** —— 一次落库失败换来的应该是"这轮没记住",而不是"这轮对话崩了"。
 * 正文按 `MAX_CHAT_HISTORY_MESSAGE_CHARS` 截断(复用画布那条上限,不另立一个数字:
 * 两处上限一旦分头漂移,以后没人说得清到底哪个在生效)。
 */
export declare function appendCadChatMessage(projectId: string, turn: CadChatTurnInput): Promise<void>;
/**
 * 读某项目最近 `limit` 条,**按时间正序**返回(最老的在前,直接就是喂大脑的顺序)。
 *
 * 查询取的是"最近 N 条",所以 SQL 侧必须是 desc + take,回来再 reverse ——
 * 写成 asc + take 会取到**最老**的 N 条,那正是最没用的那一段上下文。
 */
export declare function getCadChat(projectId: string, limit?: number): Promise<CadChatTurn[]>;
