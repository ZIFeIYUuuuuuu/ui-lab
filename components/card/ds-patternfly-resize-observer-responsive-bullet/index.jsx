import React from "react";
import { ChartBullet } from "@patternfly/react-charts/victory";
import { getResizeObserver } from "@patternfly/react-core/dist/esm/helpers/resizeObserver.js";
import { useEffect, useRef, useState } from "react";
export const ResizeObserverResponsiveBullet = () => {
  const containerRef = useRef(null);
  const observer = useRef(() => {
  });
  const [extraHeight, setExtraHeight] = useState(0);
  const [width, setWidth] = useState(0);
  const handleResize = () => {
    if (containerRef.current && containerRef.current.clientWidth) {
      setWidth(containerRef.current.clientWidth);
    }
  };
  const handleLegendAllowWrap = (newExtraHeight) => {
    if (newExtraHeight !== extraHeight) {
      setExtraHeight(newExtraHeight);
    }
  };
  const getHeight = (baseHeight) => baseHeight + extraHeight;
  useEffect(() => {
    observer.current = getResizeObserver(containerRef.current, handleResize);
    handleResize();
    return () => {
      observer.current();
    };
  }, []);
  const height = getHeight(200);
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
  return <div ref={containerRef} style={{ height: height + "px" }}>
      <ChartBullet
    ariaDesc="Storage capacity"
    ariaTitle="Bullet chart example"
    comparativeWarningMeasureData={comparativeWarningMeasureData}
    comparativeWarningMeasureLegendData={comparativeWarningMeasureLegendData}
    constrainToVisibleArea
    height={height}
    labels={({ datum }) => `${datum.name}: ${datum.y}`}
    legendAllowWrap={handleLegendAllowWrap}
    legendPosition="bottom-left"
    maxDomain={{ y: 100 }}
    name="chart1"
    padding={{
      bottom: 50,
      left: 50,
      right: 50,
      top: 100
      // Adjusted to accommodate labels
    }}
    primarySegmentedMeasureData={primarySegmentedMeasureData}
    primarySegmentedMeasureLegendData={primarySegmentedMeasureLegendData}
    qualitativeRangeData={qualitativeRangeData}
    qualitativeRangeLegendData={qualitativeRangeLegendData}
    subTitle="Measure details"
    title="Text label"
    titlePosition="top-left"
    width={width}
  />
    </div>;
};

export default ResizeObserverResponsiveBullet;
