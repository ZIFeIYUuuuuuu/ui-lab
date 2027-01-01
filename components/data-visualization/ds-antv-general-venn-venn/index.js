import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "path",
  data: {
    type: "fetch",
    value: new URL("./assets/5ad2e4d0346ceeb3b41df3.json", import.meta.url).href,
    transform: [
      {
        type: "venn",
        padding: 8,
        sets: "sets",
        size: "size",
        as: ["key", "path"]
      }
    ]
  },
  encode: { d: "path", color: "key" },
  labels: [
    {
      position: "inside",
      text: (d) => d.label || "",
      transform: [{ type: "contrastReverse" }]
    }
  ],
  style: { opacity: (d) => d.sets.length > 1 ? 1e-3 : 0.5 },
  state: { inactive: { opacity: 0.2 }, active: { opacity: 0.8 } },
  interaction: { elementHighlight: true },
  legend: false
});
chart.render();
