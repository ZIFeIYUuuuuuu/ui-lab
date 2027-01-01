import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
const types = [
  "Strongly disagree",
  "Disagree",
  "Neither agree nor disagree",
  "Agree",
  "Strongly agree"
];
const colors = ["#c30d24", "#f3a583", "#cccccc", "#94c6da", "#1770ab"];
chart.options({
  type: "interval",
  coordinate: { transform: [{ type: "transpose" }] },
  data: {
    type: "fetch",
    value: new URL("./assets/d85810c1ae3340cf60bf48.csv", import.meta.url).href
  },
  transform: [{ type: "stackY" }],
  encode: {
    x: "question",
    color: "type",
    y: (d) => d.type === "Disagree" || d.type === "Strongly disagree" ? -d.percentage : d.type === "Neither agree nor disagree" ? -d.percentage / 2 : +d.percentage
  },
  scale: { y: { nice: true }, color: { domain: types, range: colors } }
});
chart.render();
