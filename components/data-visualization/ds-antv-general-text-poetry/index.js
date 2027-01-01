import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const words = `This Is Just To Say
William Carlos Williams, 1934

I have eaten
the plums
that were in
the icebox

and which
you were probably
saving
for breakfast

Forgive me
they were delicious
so sweet
and so cold`.split("\n").map((d) => ({ text: d }));
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "text",
  data: words,
  encode: {
    x: 0.5,
    y: (_, idx) => idx,
    text: "text",
    color: (_, idx) => idx,
    opacity: (_, idx) => idx
  },
  scale: { y: { type: "point" }, color: { offset: (t) => 1 - t } },
  style: { textAlign: "center", textBaseline: "middle", fontSize: 16 },
  axis: false,
  legend: false
});
chart.render();
