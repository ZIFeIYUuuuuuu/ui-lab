export const BEVERAGE_CREATIVE_CASES = [
  {
    id: "suntory-oolong-diy",
    title: "三得利乌龙茶 · 便利店 DIY",
    takeaway: "用一连串可观察、可模仿的动作带出商品。",
    source: "https://www.ipsos.com/sites/default/files/ct/publication/documents/2024-08/%E7%9B%8A%E6%99%AE%E7%B4%A2%20x%20%E5%B0%8F%E7%BA%A2%E4%B9%A6%E9%A3%9F%E5%93%81%E9%A5%AE%E6%96%99%E8%A1%8C%E4%B8%9A%E6%B4%9E%E5%AF%9F%E6%8A%A5%E5%91%8A2024.pdf",
  },
  {
    id: "genki-daily-context",
    title: "元气森林 · 达人日常场景",
    takeaway: "把饮料放进创作者正在做的事里，让使用动作自然发生。",
    source: "https://www.mgcc.com.cn/show-13-71-1.html",
  },
] as const;

export type BeverageCreativeCaseId = typeof BEVERAGE_CREATIVE_CASES[number]["id"];
export type BeverageCreativePlan = {
  caseId: BeverageCreativeCaseId;
  title: string;
  shots: { time: string; action: string; sound: string }[];
};

export function planBeverageCreative(input: {
  platform?: "xiaohongshu";
  productInfo: string;
  duration: number;
  caseId?: BeverageCreativeCaseId;
}): BeverageCreativePlan | undefined {
  if (input.platform !== "xiaohongshu" || !/瓶装水|矿泉水|纯净水|无气泡|气泡水|饮料|茶饮|乌龙茶|果汁|苏打水|咖啡/u.test(input.productInfo)) return;
  const detail = input.caseId === "suntory-oolong-diy"
    || (!input.caseId && /倒水|倒入|冰块|冰镇|水珠|杯中|特写|DIY/iu.test(input.productInfo));
  const office = /办公|工位|电脑|上班|桌旁/u.test(input.productInfo);
  const t = (fraction: number) => Number((input.duration * fraction).toFixed(1));
  const times = ["0–1 秒", `1–${t(0.45)} 秒`, `${t(0.45)}–${t(0.78)} 秒`, `${t(0.78)}–${input.duration} 秒`];
  const shots = detail
    ? [
      ["近景从手拧瓶盖开始，瓶身和手已经入画", "瓶盖松开的轻响"],
      ["切手持近景，瓶口对准透明杯，水流落入杯中", "真实倒水声从水流出现时开始"],
      ["切杯侧，水位明显上升，倒完立刻收手", "水声随水流停止"],
      ["放下瓶子，在杯和真实包装同框时收尾", "瓶底与台面的轻碰"],
    ]
    : [
      [office ? "在普通工位，近景从敲键盘的手停下、顺手伸向水瓶开始" : "日常场景里，从手停下手上的事、顺手拿起饮料开始", office ? "两下键盘声和轻微室内底噪" : "现场轻微底噪和手碰瓶身的轻响"],
      ["沿同一手势切近一点，拿稳瓶身并拧盖，包装自然经过画面", "瓶盖松开的轻响"],
      ["侧面中近景，一口喝完，视线停在原先做的事上，表情保持日常", "动作发生时有细微衣料声和室内底噪"],
      [office ? "瓶子放回桌边，手回键盘，直接结束" : "放下饮料，继续刚才的动作，直接结束", office ? "瓶底轻碰桌面，接一两下键盘声" : "瓶底轻碰台面的实声"],
    ];
  return {
    caseId: detail ? "suntory-oolong-diy" : "genki-daily-context",
    title: detail ? "饮品细节" : office ? "工位上的一口水" : "顺手喝一口",
    shots: shots.map(([action, sound], index) => ({ time: times[index], action, sound })),
  };
}

export function beverageCreativeScript(plan: BeverageCreativePlan) {
  return [
    "执行以下小红书竖屏生活记录分镜。手机实拍观感，普通自然光，切点落在动作上，首帧已经在动。",
    ...plan.shots.map(({ time, action, sound }) => `${time} ${action}。声音：${sound}。`),
    "同一人物和地点，动作前后连续。别看镜头、闭眼陶醉或喝完表演微笑。不加棚拍英雄镜头、口播、音乐和夸张音效。只使用商品图里的产品和用户已经提供的事实。",
  ].join("\n");
}
