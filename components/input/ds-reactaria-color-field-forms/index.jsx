import React from "react";
"use client";
import { ColorField } from "../../_shared/react-aria-starter/ColorField.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
function Example(props) {
  return <Form>
      <ColorField
    {...props}
    label="Brand color"
    placeholder="Enter a color"
    name="brandColor"
    isRequired
  />

      <Button type="submit" style={{ marginTop: 8 }}>Submit</Button>
    </Form>;
}

export default Example;
