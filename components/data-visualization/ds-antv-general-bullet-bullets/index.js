import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
const data = [
  {
    title: "5\u{1F31F}",
    ranges: 100,
    measures: 40,
    target: 85
  },
  {
    title: "4\u{1F31F}",
    ranges: 100,
    measures: 80,
    target: 40
  },
  {
    title: "3\u{1F31F}",
    ranges: 100,
    measures: 20,
    target: 22
  },
  {
    title: "0-2\u{1F31F}",
    ranges: 100,
    measures: 30,
    target: 10
  }
];
chart.options({
  type: "view",
  coordinate: { transform: [{ type: "transpose" }] },
  data,
  children: [
    {
      type: "interval",
      encode: { x: "title", y: "ranges", color: "#f0efff" },
      style: { maxWidth: 30 },
      axis: {
        y: {
          grid: true,
          gridLineWidth: 2
        },
        x: {
          title: false
        }
      }
    },
    {
      type: "interval",
      encode: { x: "title", y: "measures", color: "#5B8FF9" },
      style: { maxWidth: 20 },
      labels: [
        {
          text: "measures",
          position: "right",
          textAlign: "left",
          dx: 5
        }
      ]
    },
    {
      type: "point",
      encode: {
        size: 15,
        x: "title",
        y: "target",
        shape: "line",
        color: "red"
      },
      tooltip: {
        title: false,
        items: [{ channel: "y" }]
      }
    }
  ]
});
chart.render();
