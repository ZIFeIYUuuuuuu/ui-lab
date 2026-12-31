import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const data = [
  { action: "\u6D4F\u89C8\u7F51\u7AD9", pv: 5e4 },
  { action: "\u653E\u5165\u8D2D\u7269\u8F66", pv: 35e3 },
  { action: "\u751F\u6210\u8BA2\u5355", pv: 25e3 },
  { action: "\u652F\u4ED8\u8BA2\u5355", pv: 15e3 },
  { action: "\u5B8C\u6210\u4EA4\u6613", pv: 8e3 }
];
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  coordinate: {
    transform: [{ type: "transpose" }]
  },
  data,
  encode: { x: "action", y: "pv", color: "action", shape: "funnel" },
  transform: [{ type: "symmetryY" }],
  scale: { x: { padding: 0 } },
  animate: { enter: { type: "fadeIn" } },
  labels: [
    {
      text: (d) => `${d.action}
${d.pv}`,
      position: "inside",
      transform: [{ type: "contrastReverse" }]
    }
  ],
  axis: false
});
chart.render();
