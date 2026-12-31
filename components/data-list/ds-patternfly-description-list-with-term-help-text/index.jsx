import React from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { DescriptionList } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionList.js";
import { DescriptionListGroup } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListGroup.js";
import { DescriptionListDescription } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListDescription.js";
import { DescriptionListTermHelpText } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListTermHelpText.js";
import { DescriptionListTermHelpTextButton } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListTermHelpTextButton.js";
import { Popover } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
import RhUiAddCircleFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-add-circle-fill-icon";
export const DescriptionListWithTermHelpText = () => <DescriptionList aria-label="Term help text">
    <DescriptionListGroup>
      <DescriptionListTermHelpText>
        <Popover headerContent={<div>Name</div>} bodyContent={<div>Additional name info</div>}>
          <DescriptionListTermHelpTextButton> Name </DescriptionListTermHelpTextButton>
        </Popover>
      </DescriptionListTermHelpText>
      <DescriptionListDescription>Example</DescriptionListDescription>
    </DescriptionListGroup>
    <DescriptionListGroup>
      <DescriptionListTermHelpText>
        <Popover headerContent={<div>Namespace</div>} bodyContent={<div>Additional namespace info</div>}>
          <DescriptionListTermHelpTextButton> Namespace </DescriptionListTermHelpTextButton>
        </Popover>
      </DescriptionListTermHelpText>
      <DescriptionListDescription>
        <a href="#">mary-test</a>
      </DescriptionListDescription>
    </DescriptionListGroup>
    <DescriptionListGroup>
      <DescriptionListTermHelpText>
        <Popover headerContent={<div>Labels</div>} bodyContent={<div>Additional labels info</div>}>
          <DescriptionListTermHelpTextButton> Labels </DescriptionListTermHelpTextButton>
        </Popover>
      </DescriptionListTermHelpText>
      <DescriptionListDescription>example</DescriptionListDescription>
    </DescriptionListGroup>
    <DescriptionListGroup>
      <DescriptionListTermHelpText>
        <Popover headerContent={<div>Pod selector</div>} bodyContent={<div>Additional pod selector info</div>}>
          <DescriptionListTermHelpTextButton> Pod selector </DescriptionListTermHelpTextButton>
        </Popover>
      </DescriptionListTermHelpText>
      <DescriptionListDescription>
        <Button variant="link" isInline icon={<RhUiAddCircleFillIcon />}>
          app=MyApp
        </Button>
      </DescriptionListDescription>
    </DescriptionListGroup>
    <DescriptionListGroup>
      <DescriptionListTermHelpText>
        <Popover headerContent={<div>Annotation</div>} bodyContent={<div>Additional annotation info</div>}>
          <DescriptionListTermHelpTextButton> Annotation </DescriptionListTermHelpTextButton>
        </Popover>
      </DescriptionListTermHelpText>
      <DescriptionListDescription>2 Annotations</DescriptionListDescription>
    </DescriptionListGroup>
  </DescriptionList>;

export default DescriptionListWithTermHelpText;
