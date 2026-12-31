import React from "react";
import { ChartBullet } from "@patternfly/react-charts/victory";
export const ChartBulletVerticalSegmented = () => {
  const comparativeWarningMeasureData = [{ name: "Warning", y: 88 }];
  const comparativeWarningMeasureLegendData = [{ name: "Warning" }];
  const primarySegmentedMeasureData = [
    { name: "Measure", y: 25 },
    { name: "Measure", y: 60 }
  ];
  const primarySegmentedMeasureLegendData = [{ name: "Measure 1" }, { name: "Measure 2" }];
  const qualitativeRangeData = [
    { name: "Range", y: 50 },
    { name: "Range", y: 75 }
  ];
  const qualitativeRangeLegendData = [{ name: "Range 1" }, { name: "Range 2" }];
  return <div style={{ height: "500px", width: "500px" }}>
      <ChartBullet
    ariaDesc="Storage capacity"
    ariaTitle="Bullet chart example"
    comparativeWarningMeasureData={comparativeWarningMeasureData}
    comparativeWarningMeasureLegendData={comparativeWarningMeasureLegendData}
    constrainToVisibleArea
    height={500}
    horizontal={false}
    labels={({ datum }) => `${datum.name}: ${datum.y}`}
    maxDomain={{ y: 100 }}
    name="chart10"
    padding={{
      bottom: 125,
      // Adjusted to accommodate legend
      left: 400,
      right: 50,
      top: 50
    }}
    primarySegmentedMeasureData={primarySegmentedMeasureData}
    primarySegmentedMeasureLegendData={primarySegmentedMeasureLegendData}
    qualitativeRangeData={qualitativeRangeData}
    qualitativeRangeLegendData={qualitativeRangeLegendData}
    subTitle="Measure details"
    title="Text label"
    width={500}
  />
    </div>;
};

export default ChartBulletVerticalSegmented;
