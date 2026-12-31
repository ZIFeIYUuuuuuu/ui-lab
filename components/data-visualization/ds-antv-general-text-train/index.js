import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  paddingLeft: 48,
  autoFit: true
});
const X = new Array(21).fill(0).map((_, idx) => idx + 4);
const Y = [-3, -2, -1, 0, 1, 2, 3];
chart.options({
  type: "view",
  children: [
    {
      // Time axis
      type: "text",
      data: X.slice(1),
      encode: {
        x: (v) => v,
        y: 0,
        text: (v) => v < 12 ? `${v}a` : `${v - 12}p`
      },
      scale: { x: { domain: X }, y: { domain: Y } },
      style: { fill: "grey" },
      axis: false
    },
    {
      // South / North label
      type: "text",
      data: ["South", "North"],
      encode: { x: 4, y: (_, idx) => idx == 0 ? -1 : 1, text: (t) => t },
      scale: { x: { domain: X }, y: { domain: Y } },
      style: { textAlign: "right" },
      axis: false
    },
    {
      // NLB
      type: "text",
      data: {
        type: "fetch",
        value: new URL("./assets/32fea46d07e7762ae2d0fc.json", import.meta.url).href
      },
      transform: [{ type: "stackY" }],
      encode: {
        x: (d) => Number(d.hours),
        y: (d) => d.orientation === "S" ? -1 : 1,
        color: "type",
        text: (d) => d.minutes.padStart(2, "0")
      },
      scale: {
        x: { domain: X },
        y: { domain: Y },
        color: { range: ["currentColor", "peru", "brown"] }
      },
      style: { stroke: "transparent" }
    }
  ]
});
chart.render();
