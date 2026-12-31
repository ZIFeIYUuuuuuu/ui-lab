export const proSources = [
  {
    library: "prime",
    repo: "primefaces/primevue",
    stars: 14444,
    captured: "2026-12-31",
    evidence: "https://primeui.store/primeui",
    offering: "PrimeUI 商业版中的 PrimeBlocks",
    ids: ["dialog/rep-live-prime-quickview"],
  },
  {
    library: "heroui",
    repo: "heroui-inc/heroui",
    stars: 31509,
    captured: "2026-12-31",
    evidence: "https://heroui.com/pricing",
    offering: "HeroUI Pro 组件授权",
    ids: ["generative-canvas/rep-live-heroui-routes", "select/rep-live-heroui-emoji"],
  },
  {
    library: "aggrid",
    repo: "ag-grid/ag-grid",
    stars: 15730,
    captured: "2026-12-31",
    evidence: "https://www.ag-grid.com/javascript-data-grid/integrated-charts-range-chart/",
    offering: "AG Grid Enterprise 区域图表",
    ids: ["data-list/rep-live-aggrid-charts"],
  },
  {
    library: "chakra",
    repo: "chakra-ui/chakra-ui",
    stars: 40841,
    captured: "2026-12-31",
    evidence: "https://pro.chakra-ui.com/pricing",
    offering: "Chakra UI Pro 区块授权",
    ids: ["toolbar/rep-live-chakra-theme"],
  },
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
