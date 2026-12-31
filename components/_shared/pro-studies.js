export const proSources = [
  {
    library: "swiper",
    repo: "nolimits4web/swiper",
    stars: 41954,
    captured: "2026-12-31",
    evidence: "https://swiperjs.com/premium-guide",
    offering: "Swiper 付费效果指南",
    ids: ["gallery/rep-live-swiper-effects"],
  },
  {
    library: "tiptap",
    repo: "ueberdosis/tiptap",
    stars: 39432,
    captured: "2026-12-31",
    evidence: "https://tiptap.dev/docs/ui-components/components/slash-dropdown-menu",
    offering: "Tiptap 付费 UI 组件",
    ids: ["input/rep-live-tiptap-blocks"],
  },
  {
    library: "xyflow",
    repo: "xyflow/xyflow",
    stars: 39563,
    captured: "2026-12-31",
    evidence: "https://reactflow.dev/examples/pro-examples",
    offering: "React Flow Pro 示例",
    ids: [
      "gesture-physics/rep-live-xyflow-group",
      "toolbar/rep-live-xyflow-control",
      "generative-canvas/rep-live-xyflow-routes",
      "data-list/rep-live-xyflow-tree",
    ],
  },
  {
    library: "fullcalendar",
    repo: "fullcalendar/fullcalendar",
    stars: 20865,
    captured: "2026-12-31",
    evidence: "https://fullcalendar.io/docs/premium",
    offering: "FullCalendar Premium 插件",
    ids: ["data-list/rep-live-fullcalendar-resources"],
  },
];

const byComponent = new Map(proSources.flatMap((source) => source.ids.map((id) => [id, source])));

export function proStudy(item) {
  return item.source?.type === "replicated" ? byComponent.get(item.id) : undefined;
}
