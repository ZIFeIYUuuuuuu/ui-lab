import React from "react";
import { ChartLabel, ChartLegend, ChartPie, ChartThemeColor } from "@patternfly/react-charts/victory";
import { Tooltip } from "@patternfly/react-core/dist/esm/components/Tooltip/Tooltip.js";
import { useRef } from "react";
export const ChartLegendTooltips = () => {
  const data = [
    { x: "Cats", y: 35 },
    { x: "Dogs", y: 55 },
    { x: "Birds", y: 10 }
  ];
  const LegendLabel = ({ datum, ...rest }) => {
    const ref = useRef(null);
    return <g ref={ref}>
        <ChartLabel {...rest} />
        <Tooltip content={datum.name} enableFlip triggerRef={ref} />
      </g>;
  };
  const getLegend = (legendData) => <ChartLegend data={legendData} labelComponent={<LegendLabel />} />;
  return <div style={{ height: "275px", width: "300px" }}>
      <ChartPie
    ariaDesc="Average number of pets"
    ariaTitle="Pie chart example"
    constrainToVisibleArea
    data={data}
    height={275}
    labels={({ datum }) => `${datum.x}: ${datum.y}`}
    legendComponent={getLegend([{ name: "Cats: 35" }, { name: "Dogs: 55" }, { name: "Birds: 10" }])}
    legendPosition="bottom"
    name="chart7"
    padding={{
      bottom: 65,
      left: 20,
      right: 20,
      top: 20
    }}
    themeColor={ChartThemeColor.multiOrdered}
    width={300}
  />
    </div>;
};

export default ChartLegendTooltips;
