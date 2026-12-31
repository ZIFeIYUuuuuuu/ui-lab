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
  type: "view",
  coordinate: { type: "theta", outerRadius: 0.8, innerRadius: 0.5 },
  children: [
    {
      type: "interval",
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
    },
    {
      type: "text",
      style: {
        text: "\u4E3B\u673A",
        // Relative position
        x: "50%",
        y: "50%",
        dy: -25,
        fontSize: 34,
        fill: "#8c8c8c",
        textAlign: "center"
      }
    },
    {
      type: "text",
      style: {
        text: "200",
        // Relative position
        x: "50%",
        y: "50%",
        dx: -25,
        dy: 25,
        fontSize: 44,
        fill: "#8c8c8c",
        textAlign: "center"
      }
    },
    {
      type: "text",
      style: {
        text: "\u53F0",
        // Relative position
        x: "50%",
        y: "50%",
        dx: 35,
        dy: 25,
        fontSize: 34,
        fill: "#8c8c8c",
        textAlign: "center"
      }
    }
  ]
});
chart.render();
