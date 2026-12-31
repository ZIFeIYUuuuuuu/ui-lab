import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const linkData = (data) => data.reduce((r, d, idx) => {
  if (idx > 0) {
    return r.concat({
      x1: data[idx - 1].x,
      x2: d.x,
      value: d.isTotal ? d.end : d.start
    });
  }
  return r;
}, []);
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  data: [
    { x: "Start", value: 23e6, start: 0, end: 23e6 },
    { x: "Jan", value: 22e5, start: 23e6, end: 252e5 },
    { x: "Feb", value: -46e5, start: 252e5, end: 206e5 },
    { x: "Mar", value: -91e5, start: 206e5, end: 115e5 },
    { x: "Apr", value: 37e5, start: 115e5, end: 152e5 },
    { x: "May", value: -21e5, start: 152e5, end: 131e5 },
    { x: "Jun", value: 53e5, start: 131e5, end: 184e5 },
    { x: "Jul", value: 31e5, start: 184e5, end: 215e5 },
    { x: "Aug", value: -15e5, start: 215e5, end: 2e7 },
    { x: "Sep", value: 42e5, start: 2e7, end: 242e5 },
    { x: "Oct", value: 53e5, start: 242e5, end: 295e5 },
    { x: "Nov", value: -15e5, start: 295e5, end: 28e6 },
    { x: "Dec", value: 51e5, start: 28e6, end: 331e5 },
    { x: "End", isTotal: true, value: 331e5, start: 0, end: 331e5 }
  ],
  axis: { x: { title: false }, y: { labelFormatter: "~s" } },
  legend: null,
  children: [
    {
      type: "link",
      data: { transform: [{ type: "custom", callback: linkData }] },
      encode: { x: ["x1", "x2"], y: "value" },
      style: { stroke: "#697474" },
      tooltip: false
    },
    {
      type: "interval",
      encode: {
        x: "x",
        y: ["start", "end"],
        color: (d, idx) => idx === 0 || d.isTotal ? "D" : d.value > 0 ? "P" : "N",
        size: 24
      },
      scale: {
        color: {
          domain: ["P", "N", "D"],
          range: ["#64b5f6", "#ef6c00", "#96a6a6"]
        }
      },
      style: { stroke: "#697474" },
      labels: [
        {
          text: "value",
          formatter: "~s",
          position: (d) => d.value > 0 ? "top" : "bottom",
          textBaseline: (d) => d.value > 0 ? "bottom" : "top",
          fontSize: 10,
          dy: (d) => d.value > 0 ? -4 : 4
        }
      ],
      tooltip: {
        items: [
          { channel: "y", valueFormatter: "~s" },
          { channel: "y1", valueFormatter: "~s" }
        ]
      }
    }
  ]
});
chart.render();
