import React from "react";
import { Level } from "@patternfly/react-core/dist/esm/layouts/Level/Level.js";
import { LevelItem } from "@patternfly/react-core/dist/esm/layouts/Level/LevelItem.js";
export const LevelWithGutters = () => <Level hasGutter>
    <LevelItem>Level Item</LevelItem>
    <LevelItem>Level Item</LevelItem>
    <LevelItem>Level Item</LevelItem>
  </Level>;

export default LevelWithGutters;
