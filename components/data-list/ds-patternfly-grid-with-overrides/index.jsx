import React from "react";
import { Grid } from "@patternfly/react-core/dist/esm/layouts/Grid/Grid.js";
import { GridItem } from "@patternfly/react-core/dist/esm/layouts/Grid/GridItem.js";
export const GridWithOverrides = () => <Grid sm={6} md={4} lg={3} xl2={1}>
    <GridItem span={3} rowSpan={2}>
      span = 3 rowSpan= 2
    </GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
    <GridItem>Grid Item</GridItem>
  </Grid>;

export default GridWithOverrides;
