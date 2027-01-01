import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
import { schemeTableau10 } from "d3-scale-chromatic";
const chart = new Chart({
  container: "container",
  autoFit: true
});
const data = [
  {
    source: "\u5317\u4EAC",
    target: "\u5929\u6D25",
    value: 30
  },
  {
    source: "\u5317\u4EAC",
    target: "\u4E0A\u6D77",
    value: 80
  },
  {
    source: "\u5317\u4EAC",
    target: "\u6CB3\u5317",
    value: 46
  },
  {
    source: "\u5317\u4EAC",
    target: "\u8FBD\u5B81",
    value: 49
  },
  {
    source: "\u5317\u4EAC",
    target: "\u9ED1\u9F99\u6C5F",
    value: 69
  },
  {
    source: "\u5317\u4EAC",
    target: "\u5409\u6797",
    value: 19
  },
  {
    source: "\u5929\u6D25",
    target: "\u6CB3\u5317",
    value: 62
  },
  {
    source: "\u5929\u6D25",
    target: "\u8FBD\u5B81",
    value: 82
  },
  {
    source: "\u5929\u6D25",
    target: "\u4E0A\u6D77",
    value: 16
  },
  {
    source: "\u4E0A\u6D77",
    target: "\u9ED1\u9F99\u6C5F",
    value: 16
  },
  {
    source: "\u6CB3\u5317",
    target: "\u9ED1\u9F99\u6C5F",
    value: 76
  },
  {
    source: "\u6CB3\u5317",
    target: "\u5185\u8499\u53E4",
    value: 24
  },
  {
    source: "\u5185\u8499\u53E4",
    target: "\u5317\u4EAC",
    value: 32
  }
];
chart.options({
  type: "chord",
  data: {
    value: { links: data }
  },
  layout: {
    nodeWidthRatio: 0.05
  },
  scale: { color: { range: schemeTableau10 } },
  style: { labelFontSize: 15, linkFillOpacity: 0.6 }
});
chart.render();
