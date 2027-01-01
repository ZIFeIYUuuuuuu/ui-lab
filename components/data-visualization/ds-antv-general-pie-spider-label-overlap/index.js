import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart;
chart.options({
  type: "interval",
  data: [
    { type: "\u5FAE\u535A", value: 93.33 },
    { type: "\u5176\u4ED6", value: 6.67 },
    { type: "\u8BBA\u575B", value: 4.77 },
    { type: "\u7F51\u7AD9", value: 1.44 },
    { type: "\u5FAE\u4FE1", value: 1.12 },
    { type: "\u5BA2\u6237\u7AEF", value: 1.05 },
    { type: "\u65B0\u95FB", value: 0.81 },
    { type: "\u89C6\u9891", value: 0.39 },
    { type: "\u535A\u5BA2", value: 0.37 },
    { type: "\u62A5\u520A", value: 0.17 }
  ],
  encode: { y: "value", color: "type" },
  transform: [{ type: "stackY" }],
  coordinate: { type: "theta" },
  animate: { enter: { type: "waveIn" } },
  labels: [
    {
      position: "spider",
      text: (d) => `${d.type} (${d.value})`
    }
  ],
  legend: false
});
chart.render();
