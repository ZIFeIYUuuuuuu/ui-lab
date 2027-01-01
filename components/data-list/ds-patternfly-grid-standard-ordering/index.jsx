import React from "react";
import { Grid } from "@patternfly/react-core/dist/esm/layouts/Grid/Grid.js";
import { GridItem } from "@patternfly/react-core/dist/esm/layouts/Grid/GridItem.js";
export const GridStandardOrdering = () => <Grid hasGutter span={3}>
    <GridItem order={{ default: "2" }}>Item A</GridItem>
    <GridItem>Item B</GridItem>
    <GridItem order={{ default: "-1" }}>Item C</GridItem>
  </Grid>;

export default GridStandardOrdering;
