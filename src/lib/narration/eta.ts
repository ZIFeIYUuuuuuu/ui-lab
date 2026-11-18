/**
 * 口播软 ETA —— 这条公式的**唯一的家**。
 *
 * 为什么单独一个叶子模块:公式的三个消费方分处三层(service 的交棒话术、run-turn 的回执、
 * 画布占位卡),而 `narration/engine.ts` 顶层会把 kling/bailian provider 拽进客户端包,
 * 客户端引不了它 —— 于是画布那份曾经是**手抄的镜像**,余量 `+6` 在仓库里同时存在三份。
 * 三份各自都对,加起来的效果是:改任何一处,另外两处照绿,而用户会看见聊天与画布报两个数。
 *
 * 根因不是"忘了同步",是这个公式没有一个所有人都够得着的家。零依赖的叶子模块就是那个家。
 */

/** 可灵表情引擎实测最差实时率(199 秒音频跑出 7.2 倍时长,≈27.6)。 */
export const KLING_MEASURED_RTF_WORST = 199 / 7.2;

/** 排队/下载/转码的余量(分钟)。宁可报多不报少 —— 提前出片是惊喜,晚点出片是投诉。 */
export const NARRATION_ETA_SLACK_MIN = 6;

/** 口播软 ETA(分钟):服务端交棒话术与画布占位卡吃的是同一个返回值。 */
export function narrationEtaMinutes(durationSec: number): number {
  return Math.ceil((durationSec * KLING_MEASURED_RTF_WORST) / 60) + NARRATION_ETA_SLACK_MIN;
}
