/**
 * 「3D入口」参数化 CAD 线的回合执行器:大脑循环 + 确认门 + 工具派发。
 *
 * 本文件是**「聊天」与「扣费」之间唯一那道闸**,所以它的形状由三条第一性的事实决定:
 *
 *  1. **确认的证据只能由服务端产生。** 模型可以说"用户已经同意了",但那是它自己写的字。
 *     唯一算数的证据是历史里一条 `kind=step / step=建模方案` 的消息 —— 那条消息由服务端
 *     在上一轮写入,模型碰不到写入这一步。所以判据是 `latestRegisteredDesignPlan(history)`,
 *     而且**只看进入本轮之前的历史**:本轮刚登记的方案用户根本还没看见,更谈不上答应。
 *
 *  2. **残缺的工具调用比没有工具调用更危险。** 流式 `arguments` 是拼起来的 JSON,被
 *     max_tokens 从中间砍断后 `JSON.parse` 必失败。此时若照画布那套 fallback 成 `{}`,
 *     propose_design_plan 就会登记一份**空方案**并武装确认门,用户看到的是一个空方案上的
 *     确认按钮 —— 点下去就按空方案烧钱。所以这里**没有** `args = {}` 这条退路:解析不出来
 *     就整条作废,并如实告诉用户"上一次调用没说完"。
 *     (大脑侧已经在 `finish_reason==="length"` 时丢弃这类调用,这里是同一条规则的第二道闸:
 *      两处都不许把"半截"当成"完整"。)
 *
 *  3. **成败必须由代码说,不能由模型说。** "工具失败之后宣布已经建好"是这条线上最贵的谎:
 *     用户会去找一个不存在的文件,并以为钱换到了东西。所以每一次真实的建模/重建都会追加一条
 *     **确定性**的结局文案,判据钉在 `status.status` 与 `status.failureCode` 上,
 *     绝不去匹配 errorMessage 那句散文(文案会改、会被翻译、会被拼接)。
 *
 * ⚠️与画布 agent 零耦合:不注入品牌/口播/素材,不认 canvasId,不 import canvas-agent/run-turn。
 * 只借它那两件与画布无关的纯件(sanitize/长度上限)。
 */
import type { AuthUser } from "@/lib/auth/middleware";
import type { CadModelStatus } from "@/lib/cad/service";
import { type CadParameterDef, type CadSpec } from "@/lib/cad/spec";
import { type ReasoningEffort, type ToolDefinition, type ToolChoice } from "@/lib/chat/chat-brain";
import type { ChatMessage } from "@/lib/chat/chat-tools";
import type { CadChatTurn } from "./store";
/** 大脑吐出来的一片。与 `streamLLMWithTools` 的产物同形 —— 注入替身按这个形状写脚本。 */
export interface CadStreamChunk {
    type: "text" | "tool_call" | "done";
    content?: string;
    tool?: {
        id: string;
        name: string;
        arguments: string;
    };
}
/** 可注入的大脑。`streamLLMWithTools` 天然满足它。 */
export type CadStream = (messages: ChatMessage[], tools?: ToolDefinition[], opts?: {
    maxTokens?: number;
    reasoningEffort?: ReasoningEffort;
    toolChoice?: ToolChoice;
}) => AsyncIterable<CadStreamChunk>;
export interface CadTurnInput {
    projectId: string;
    /**
     * 这一轮的人。服务层要拿它扣费、解归属段 —— 只给 userId 会逼服务层去反查用户,
     * 而路由本来就握着完整的 AuthUser。
     * ⚠️计划里这一栏写的是 `userId: string`,实现改成 AuthUser,理由见上(已在报告里记)。
     */
    user: AuthUser;
    userMessage: string;
    /** 进入本轮之前的历史(store.getCadChat 的产物)。确认门的证据只从这里取。 */
    history: CadChatTurn[];
    /** 登录态。访客可以聊、可以看方案,但**任何会动钱的工具都不许执行**。 */
    authenticated: boolean;
    /** 项目里是否已有模型;不给就从历史里推(有过 cadModelId 就算有)。只影响提示词开合。 */
    hasModels?: boolean;
    /**
     * 本项目最近一个**已交付(ready)**模型的建成时间(ISO)。确认门的第二份凭证 ——
     * 见 planAlreadyBuilt:`建模完成` 那条 step 是**尽力而为**落的库,丢一条就把一份已经
     * 花过 150 积分的方案重新盘活。`CadModel` 行与扣费写在同一个事务里,丢不掉。
     * 只认 ready:失败的行也会落库,拿它当兑现凭证会让「再试一次」得重走一遍确认。
     */
    lastReadyModelAt?: string | null;
}
export interface CadTurnResult {
    reply: string;
    awaitingConfirmation: boolean;
    builtModelId?: string;
}
/** 服务端写进思考链的一步。路由按 `kind:"step"` 落库,下一轮它就是确认门的证据。 */
export interface CadTurnStep {
    step: string;
    content: string;
    cadModelId?: string;
    failure?: CadBuildFailureDetail;
}
export interface CadBuildFailureDetail {
    cadModelId: string;
    featureId?: string;
    failureCode: CadModelStatus["failureCode"];
    errorMessage: string;
    parameters: Record<string, CadParameterDef>;
}
export interface CadTurnDeps {
    stream?: CadStream;
    createAndBuildCadModel?: (input: {
        user: AuthUser;
        projectId: string;
        name?: string;
        spec: CadSpec;
    }) => Promise<CadModelStatus>;
    rebuildCadModel?: (input: {
        user: AuthUser;
        modelId: string;
        patch?: Record<string, number>;
        spec?: CadSpec;
    }) => Promise<CadModelStatus>;
    getCadModelStatus?: (modelId: string) => Promise<CadModelStatus | null>;
    /**
     * Task 5 的产物。**没接进来时如实说"还没接入"**,绝不假装标注成功。
     * ⚠️`user` 是必填的:`asset_id` 是大脑从工具参数里递过来的**不可信输入**,而路由那道
     * assertProjectAccess 只看得见 projectId、看不见它。归属谓词只能钉在写口自己身上,
     * 所以调用方在类型上就没有"忘了传身份"这条路。
     */
    setRealSize?: (input: {
        user: AuthUser;
        assetId: string;
        axis: "height" | "width" | "depth" | "longest";
        mm: number;
    }) => Promise<number[]>;
    onStep?: (step: CadTurnStep) => void | Promise<void>;
    onText?: (delta: string) => void | Promise<void>;
}
/**
 * 工具参数解析。**没有 `args = {}` 这条退路**(见文件头 ②):
 * 解析不出来就是"这条调用作废",不是"这条调用没有参数"。
 * 空串是另一回事(模型对无参工具会发空串),照 `{}` 处理,再由各工具自己的必填校验去拒。
 */
export declare function parseToolArguments(raw: unknown): {
    ok: true;
    args: Record<string, unknown>;
} | {
    ok: false;
};
/** 只收有限数值。字符串数字("300")照收——模型经常这么发;非数值一律剔掉,不猜。 */
export declare function normalizeParamPatch(raw: unknown): Record<string, number>;
/**
 * 「最近这份方案是不是已经兑现过了」。
 *
 * 少了这条,确认门有一个只在**成功之后**才显形的缺口:方案登记 → 用户确认 → 建成,
 * 那条 `建模方案` 消息还留在回看窗口里,于是下一轮模型再调一次 build_cad_model,
 * 门照样放行 —— 用户没有确认过第二次,钱却又花了一次。
 *
 * 判据是**相对次序**,不是又一个时间窗:从后往前扫,先撞上谁就是谁说了算。
 * 这样就不需要第二个 lookback 常量(两个窗口一旦分头漂移,没人说得清哪个在生效)。
 * 只认成功那一档:失败落的是 `建模失败`,不吃掉方案 —— 否则"再试一次"要重走一遍确认。
 *
 * ⚠️第二份凭证 `lastReadyModelAt`:上面那条 `建模完成` step 是**尽力而为**落的库
 * (store 自己吞一层、路由再吞一层),丢一条就等于把一份已经花过钱的方案重新盘活。
 * 所以在"方案比出件更近"这一支上再问一次那个丢不掉的事实:本项目最近一个 **ready**
 * 模型是不是比这份方案还新 —— 那行是与扣费同一个事务写的,比任何一条聊天记录都硬。
 */
export declare function planAlreadyBuilt(history: CadChatTurn[], lastReadyModelAt?: string | null): boolean;
/**
 * 建模/重建的结局文案。**判据只有两个字段**:`status` 与 `failureCode`。
 *
 * 绝不匹配 errorMessage 那句散文 —— 文案会改、会被翻译、会被拼接,而 failureCode 是
 * 服务层按错误的**形状**给出的机器可读结论。分错的代价不对称:把 kernel 说成 busy,
 * 用户会对着一份永远建不出来的规格一直点"重试"。
 */
export declare function describeModelOutcome(status: CadModelStatus, verb: "build" | "rebuild"): string;
export declare function runCadTurn(input: CadTurnInput, deps?: CadTurnDeps): Promise<CadTurnResult>;
