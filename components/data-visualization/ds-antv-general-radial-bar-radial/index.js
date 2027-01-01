import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  coordinate: { type: "radial", innerRadius: 0.1, endAngle: Math.PI },
  data: [
    { question: "\u95EE\u9898 1", percent: 0.21 },
    { question: "\u95EE\u9898 2", percent: 0.4 },
    { question: "\u95EE\u9898 3", percent: 0.49 },
    { question: "\u95EE\u9898 4", percent: 0.52 },
    { question: "\u95EE\u9898 5", percent: 0.53 },
    { question: "\u95EE\u9898 6", percent: 0.84 },
    { question: "\u95EE\u9898 7", percent: 1 },
    { question: "\u95EE\u9898 8", percent: 1.2 }
  ],
  encode: { x: "question", y: "percent", color: "percent" },
  style: { stroke: "white" },
  scale: {
    color: {
      range: "#BAE7FF-#1890FF-#0050B3"
    }
  },
  axis: { y: { tickFilter: (d, i) => i !== 0 } },
  legend: {
    color: {
      length: 400,
      position: "bottom",
      layout: { justifyContent: "center" }
    }
  },
  animate: { enter: { type: "waveIn", duration: 800 } }
});
chart.render();
