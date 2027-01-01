import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  data: {
    type: "fetch",
    value: new URL("./assets/960ad9d3c8d761f9f1ade9.json", import.meta.url).href
  },
  interaction: { tooltip: { filter: (d) => parseInt(d.value) > 0 } },
  children: [
    {
      type: "area",
      transform: [{ type: "stackY", orderBy: "maxIndex", reverse: true }],
      encode: {
        x: (d) => new Date(d.year),
        y: "revenue",
        series: "format",
        color: "group",
        shape: "smooth"
      },
      axis: { y: { labelFormatter: "~s" } },
      tooltip: { items: [{ channel: "y", valueFormatter: ".2f" }] }
    },
    {
      type: "line",
      transform: [
        { type: "stackY", orderBy: "maxIndex", reverse: true, y: "y1" }
      ],
      encode: {
        x: (d) => new Date(d.year),
        y: "revenue",
        series: "format",
        shape: "smooth",
        // For legendFilter.
        color: "group"
      },
      style: { stroke: "white" },
      tooltip: false
    }
  ]
});
chart.render();
