import React from "react";
import { Form } from "@patternfly/react-core/dist/esm/components/Form/Form.js";
import { FormGroup } from "@patternfly/react-core/dist/esm/components/Form/FormGroup.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
import { FormHelperText } from "@patternfly/react-core/dist/esm/components/Form/FormHelperText.js";
export const FormHorizontalFormHelperText = () => <Form isHorizontal>
    <FormGroup label="Label" hasNoPaddingTop isStack fieldId="horizontal-form-helper-options" role="group">
      <FormHelperText>
        <HelperText>
          <HelperTextItem>Select all that apply:</HelperTextItem>
        </HelperText>
      </FormHelperText>
      <Checkbox label="Option 1" id="option-03" />
      <Checkbox label="Option 2" id="option-04" />
    </FormGroup>
  </Form>;

export default FormHorizontalFormHelperText;
