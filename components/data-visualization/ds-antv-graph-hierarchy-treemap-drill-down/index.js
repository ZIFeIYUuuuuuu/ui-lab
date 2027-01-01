import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
const data = {
  name: "\u5546\u54C1",
  children: [
    {
      name: "\u6587\u5177",
      children: [
        {
          name: "\u7B14",
          children: [
            { name: "\u94C5\u7B14", value: 430 },
            { name: "\u5706\u73E0\u7B14", value: 530 },
            { name: "\u94A2\u7B14", value: 80 },
            { name: "\u6C34\u5F69", value: 130 }
          ]
        },
        { name: "\u94C5\u7B14\u76D2", value: 30 },
        { name: "\u76F4\u5C3A", value: 60 },
        { name: "\u7B14\u8BB0\u672C", value: 160 },
        { name: "\u5176\u4ED6", value: 80 }
      ]
    },
    {
      name: "\u96F6\u98DF",
      children: [
        { name: "\u997C\u5E72", value: 280 },
        { name: "\u8FA3\u6761", value: 150 },
        { name: "\u725B\u5976\u7CD6", value: 210 },
        { name: "\u6CE1\u6CE1\u7CD6", value: 80 },
        {
          name: "\u996E\u54C1",
          children: [
            { name: "\u53EF\u4E50", value: 122 },
            { name: "\u77FF\u6CC9\u6C34", value: 244 },
            { name: "\u679C\u6C41", value: 49 },
            { name: "\u725B\u5976", value: 82 }
          ]
        },
        { name: "\u5176\u4ED6", value: 40 }
      ]
    },
    { name: "\u5176\u4ED6", value: 450 }
  ]
};
chart.options({
  type: "treemap",
  data: {
    value: data
  },
  layout: {
    tile: "treemapBinary",
    paddingInner: 5
  },
  encode: { value: "value" },
  interaction: {
    treemapDrillDown: {
      breadCrumbY: 12,
      activeFill: "#873bf4"
    }
  },
  style: {
    labelFill: "#000",
    labelStroke: "#fff",
    labelLineWidth: 1.5,
    labelFontSize: 14,
    labelPosition: "top-left",
    labelDx: 5,
    labelDy: 5
  }
});
chart.render();
