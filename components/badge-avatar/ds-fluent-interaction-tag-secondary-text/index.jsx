import React from "react";
import { InteractionTag, InteractionTagPrimary } from "@fluentui/react-tags";
export const SecondaryText = () => <InteractionTag>
    <InteractionTagPrimary secondaryText="Secondary text">Primary text</InteractionTagPrimary>
  </InteractionTag>;

export default SecondaryText;
