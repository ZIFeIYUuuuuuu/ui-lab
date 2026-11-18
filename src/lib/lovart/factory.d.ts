import { LovartAgentImageProvider, type LovartAgentDeps, type LovartCredentials } from "./agent-provider";
import type { LovartDirectDeps } from "./direct";
/**
 * 适配器模式:只换画笔,MOYAG 的两步门(先出方案/规格留空/确认才印)仍在。
 * 未显式打开时整条链路不参与出图。
 */
export declare function isLovartImageBackendEnabled(): boolean;
/**
 * 直通模式:连交互一起换成 Lovart 的 —— 用户原话直接进 /chat,没有两步门。
 * 与上面那个**互相独立**:一个换画笔,一个换交互,可以只开其中一个。
 * ⚠️ 打开它就等于放弃"规格留空让用户填"(已知并被接受,见 direct.ts 头注)。
 */
export declare function isLovartDirectModeEnabled(): boolean;
export declare function lovartImageToolsFromEnv(): string[] | undefined;
export declare function lovartCredentialsFromEnv(): LovartCredentials | null;
export declare function createLovartAgentDeps(): LovartAgentDeps;
export declare function createLovartAgentProvider(): LovartAgentImageProvider;
/**
 * 直通模式的真实依赖。与适配器共用同一套零件,区别只在计费:
 * 这里按**实际产出张数**后扣(见 direct.ts),而适配器走 run-turn 的既有预扣。
 */
export declare function createLovartDirectDeps(canvasId: string): LovartDirectDeps;
