import React from "react";
import { ChartDonutThreshold, ChartDonutUtilization } from "@patternfly/react-charts/victory";
export const ChartUtilSmallSubtitle = () => {
  const dataThreshold = [
    { x: "Warning at 60%", y: 60 },
    { x: "Danger at 90%", y: 90 }
  ];
  const dataUtil = { x: "Storage capacity", y: 45 };
  const legendData = [
    { name: `Storage capacity: 45%` },
    { name: "Warning threshold at 60%" },
    { name: "Danger threshold at  90%" }
  ];
  return <div style={{ height: "200px", width: "425px" }}>
      <ChartDonutThreshold
    ariaDesc="Storage capacity"
    ariaTitle="Donut utilization chart with static threshold example"
    constrainToVisibleArea
    data={dataThreshold}
    height={200}
    labels={({ datum }) => datum.x ? datum.x : null}
    name="chart17"
    padding={{
      bottom: 30,
      // Adjusted to accommodate label
      left: 20,
      right: 260,
      // Adjusted to accommodate legend
      top: 20
    }}
    subTitlePosition="bottom"
    width={425}
  >
        <ChartDonutUtilization
    data={dataUtil}
    labels={({ datum }) => datum.x ? `${datum.x}: ${datum.y}%` : null}
    legendData={legendData}
    legendOrientation="vertical"
    subTitle="of 100 GBps"
    title="45%"
    thresholds={[{ value: 60 }, { value: 90 }]}
  />
      </ChartDonutThreshold>
    </div>;
};

export default ChartUtilSmallSubtitle;
