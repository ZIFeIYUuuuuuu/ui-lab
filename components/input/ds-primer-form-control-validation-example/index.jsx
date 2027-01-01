import React from "react";
import { FormControl, TextInput } from "@primer/react";

const Example = () => {
  const [value, setValue] = React.useState("mona lisa");
  const [validationResult, setValidationResult] = React.useState("");
  const doesValueContainSpaces = (inputValue) => /\s/g.test(inputValue);
  const handleInputChange = (e) => {
    setValue(e.currentTarget.value);
  };
  React.useEffect(() => {
    if (doesValueContainSpaces(value)) {
      setValidationResult("noSpaces");
    } else if (value) {
      setValidationResult("validName");
    }
  }, [value]);
  return <FormControl>
      <FormControl.Label>GitHub handle</FormControl.Label>
      <TextInput block value={value} onChange={handleInputChange} />
      {validationResult === "noSpaces" && <FormControl.Validation variant="error">GitHub handles cannot contain spaces</FormControl.Validation>}
      {validationResult === "validName" && <FormControl.Validation variant="success">Valid name</FormControl.Validation>}
      <FormControl.Caption>
        With or without &quot;@&quot;. For example &quot;monalisa&quot; or &quot;@monalisa&quot;
      </FormControl.Caption>
    </FormControl>;
};
export default Example;
