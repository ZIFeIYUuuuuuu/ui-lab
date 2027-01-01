import React from "react";
import { Dropdown, Option } from "@fluentui/react-combobox";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  root: {
    maxWidth: "400px"
  }
});
export const WithField = (props) => {
  const styles = useStyles();
  const options = ["Cat", "Caterpillar", "Corgi", "Chupacabra", "Dog", "Ferret", "Fish", "Fox", "Hamster", "Snake"];
  return <Field label="Best pet" required hint="Try picking 'Cat'" className={styles.root}>
      <Dropdown placeholder="Select an animal" {...props}>
        {options.map((option) => <Option key={option} disabled={option === "Ferret"}>
            {option}
          </Option>)}
      </Dropdown>
    </Field>;
};

export default WithField;
