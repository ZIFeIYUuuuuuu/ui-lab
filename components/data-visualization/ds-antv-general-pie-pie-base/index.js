import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const data = [
  { item: "\u4E8B\u4F8B\u4E00", count: 40, percent: 0.4 },
  { item: "\u4E8B\u4F8B\u4E8C", count: 21, percent: 0.21 },
  { item: "\u4E8B\u4F8B\u4E09", count: 17, percent: 0.17 },
  { item: "\u4E8B\u4F8B\u56DB", count: 13, percent: 0.13 },
  { item: "\u4E8B\u4F8B\u4E94", count: 9, percent: 0.09 }
];
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  coordinate: { type: "theta", outerRadius: 0.8 },
  data,
  transform: [{ type: "stackY" }],
  encode: { y: "percent", color: "item" },
  legend: {
    color: { position: "bottom", layout: { justifyContent: "center" } }
  },
  labels: [
    {
      position: "outside",
      text: (data2) => `${data2.item}: ${data2.percent * 100}%`
    }
  ],
  tooltip: {
    items: [
      (data2) => ({
        name: data2.item,
        value: `${data2.percent * 100}%`
      })
    ]
  }
});
chart.render();
