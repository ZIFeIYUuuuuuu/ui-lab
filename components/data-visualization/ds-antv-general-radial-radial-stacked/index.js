import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const data = [
  { State: "WY", \u5C0F\u4E8E5\u5C81: 25635, "5\u81F313\u5C81": 1890, "14\u81F317\u5C81": 9314 },
  { State: "DC", \u5C0F\u4E8E5\u5C81: 30352, "5\u81F313\u5C81": 20439, "14\u81F317\u5C81": 10225 },
  { State: "VT", \u5C0F\u4E8E5\u5C81: 38253, "5\u81F313\u5C81": 42538, "14\u81F317\u5C81": 15757 },
  { State: "ND", \u5C0F\u4E8E5\u5C81: 51896, "5\u81F313\u5C81": 67358, "14\u81F317\u5C81": 18794 },
  { State: "AK", \u5C0F\u4E8E5\u5C81: 72083, "5\u81F313\u5C81": 85640, "14\u81F317\u5C81": 22153 }
];
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  coordinate: { type: "radial" },
  data: {
    value: data,
    transform: [
      {
        type: "fold",
        fields: ["\u5C0F\u4E8E5\u5C81", "5\u81F313\u5C81", "14\u81F317\u5C81"],
        key: "\u5E74\u9F84\u6BB5",
        value: "\u4EBA\u53E3\u6570\u91CF",
        retains: ["State"]
      }
    ]
  },
  encode: { x: "State", y: "\u4EBA\u53E3\u6570\u91CF", color: "\u5E74\u9F84\u6BB5" },
  scale: {
    y: { domainMax: 2e5 },
    color: { range: ["#6395FA", "#62DAAB", "#657798"] }
  },
  transform: [{ type: "stackY" }],
  axis: {
    x: {
      title: false,
      line: true
    },
    y: {
      line: true,
      grid: true,
      gridLineDash: [4, 4],
      tickCount: 10,
      tickFilter: (datum) => datum != 2e5
    }
  },
  legend: {
    color: {
      position: "bottom",
      layout: { justifyContent: "center" }
    }
  },
  interaction: {
    elementHighlightByX: true,
    tooltip: {
      shared: true
    }
  }
});
chart.render();
