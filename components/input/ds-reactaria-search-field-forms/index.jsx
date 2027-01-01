import React from "react";
"use client";
import { SearchField } from "../../_shared/react-aria-starter/SearchField.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
;
function Example(props) {
  return <Form>
      <SearchField
    {...props}
    label="Search"
    placeholder="Search documents"
    name="search"
    {...{ isRequired: true }}
  />
      <Button type="submit">Submit</Button>
    </Form>;
}

export default Example;
