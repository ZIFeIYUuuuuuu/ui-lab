import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const data = [
  { year: "2000", "\u7C7B\u578B A": 21, "\u7C7B\u578B B": 16, "\u7C7B\u578B C": 8 },
  { year: "2001", "\u7C7B\u578B A": 25, "\u7C7B\u578B B": 16, "\u7C7B\u578B C": 8 },
  { year: "2002", "\u7C7B\u578B A": 25, "\u7C7B\u578B B": 15, "\u7C7B\u578B C": 8 },
  { year: "2003", "\u7C7B\u578B A": 25, "\u7C7B\u578B B": 14, "\u7C7B\u578B C": 7 },
  { year: "2004", "\u7C7B\u578B A": 25, "\u7C7B\u578B B": 14, "\u7C7B\u578B C": 7 },
  { year: "2005", "\u7C7B\u578B A": 24, "\u7C7B\u578B B": 13, "\u7C7B\u578B C": 8 },
  { year: "2006", "\u7C7B\u578B A": 24, "\u7C7B\u578B B": 14, "\u7C7B\u578B C": 7 },
  { year: "2007", "\u7C7B\u578B A": 26, "\u7C7B\u578B B": 16, "\u7C7B\u578B C": 7 },
  { year: "2008", "\u7C7B\u578B A": 26, "\u7C7B\u578B B": 15.2, "\u7C7B\u578B C": 8 },
  { year: "2009", "\u7C7B\u578B A": 27.1, "\u7C7B\u578B B": 15.2, "\u7C7B\u578B C": 10 },
  { year: "2010", "\u7C7B\u578B A": 27.5, "\u7C7B\u578B B": 15.4, "\u7C7B\u578B C": 8 },
  { year: "2011", "\u7C7B\u578B A": 26.4, "\u7C7B\u578B B": 15.2, "\u7C7B\u578B C": 9 },
  { year: "2012", "\u7C7B\u578B A": 28.8, "\u7C7B\u578B B": 15.4, "\u7C7B\u578B C": 9 },
  { year: "2013", "\u7C7B\u578B A": 33.3, "\u7C7B\u578B B": 16.7, "\u7C7B\u578B C": 12 },
  { year: "2014", "\u7C7B\u578B A": 38.2, "\u7C7B\u578B B": 19.5, "\u7C7B\u578B C": 18 }
];
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  coordinate: { type: "polar", innerRadius: 0.1 },
  interaction: {
    tooltip: {
      body: false,
      crosshairsStroke: "red",
      crosshairsStrokeWidth: 4
    },
    elementHighlight: true
  },
  data: {
    value: data,
    transform: [
      {
        type: "fold",
        fields: ["\u7C7B\u578B A", "\u7C7B\u578B B", "\u7C7B\u578B C"],
        key: "\u96BE\u6C11\u7C7B\u578B",
        value: "count"
      }
    ]
  },
  encode: { x: "year", y: "count", color: "\u96BE\u6C11\u7C7B\u578B" },
  scale: { x: { padding: 0 } },
  style: {
    lineWidth: 1,
    stroke: "#fff"
  },
  transform: [{ type: "stackY" }],
  axis: {
    x: {
      line: true,
      grid: true,
      gridLineDash: [0, 0],
      gridLineWidth: 1
    },
    y: {
      title: false,
      line: true,
      gridLineWidth: 1
    }
  },
  legend: {
    color: {
      position: "bottom",
      layout: {
        justifyContent: "center"
      }
    }
  },
  state: {
    active: { stroke: "black", lineWidth: 1, zIndex: 101 },
    inactive: { opacity: 0.5, zIndex: 100 }
  }
});
chart.render();
