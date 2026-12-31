import React from "react";
import { Label, LabelColor } from "@patternfly/react-core/dist/esm/components/Label/Label.js";
import { LabelGroup } from "@patternfly/react-core/dist/esm/components/Label/LabelGroup.js";
import RhUiInformationFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-information-fill-icon";
export const LabelGroupOverflow = () => <LabelGroup>
    <Label icon={<RhUiInformationFillIcon />}>Label 1</Label>
    <Label icon={<RhUiInformationFillIcon />} color={LabelColor.blue}>
      Label 2
    </Label>
    <Label icon={<RhUiInformationFillIcon />} color={LabelColor.green}>
      Label 3
    </Label>
    <Label icon={<RhUiInformationFillIcon />} color={LabelColor.orange}>
      Label 4
    </Label>
    <Label icon={<RhUiInformationFillIcon />} color={LabelColor.red}>
      Label 5
    </Label>
    <Label icon={<RhUiInformationFillIcon />} color={LabelColor.purple}>
      Label 6
    </Label>
  </LabelGroup>;

export default LabelGroupOverflow;
