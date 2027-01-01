import React from "react";
import { Combobox, Option } from "@fluentui/react-combobox";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
import { Persona } from "@fluentui/react-persona";
const useStyles = makeStyles({
  root: {
    // Stack the label above the field with a gap
    display: "grid",
    gridTemplateRows: "repeat(1fr)",
    justifyItems: "start",
    gap: "2px",
    maxWidth: "400px"
  }
});
export const ComplexOptions = (props) => {
  const comboId = useId("combo-default");
  const styles = useStyles();
  return <div className={styles.root}>
      <label id={comboId}>Schedule a meeting</label>
      <Combobox aria-labelledby={comboId} {...props}>
        <Option text="Katri Athokas">
          <Persona
    avatar={{ color: "colorful", "aria-hidden": true }}
    name="Katri Athokas"
    presence={{
      status: "available"
    }}
    secondaryText="Available"
  />
        </Option>
        <Option text="Elvia Atkins">
          <Persona
    avatar={{ color: "colorful", "aria-hidden": true }}
    name="Elvia Atkins"
    presence={{
      status: "busy"
    }}
    secondaryText="Busy"
  />
        </Option>
        <Option text="Cameron Evans">
          <Persona
    avatar={{ color: "colorful", "aria-hidden": true }}
    name="Cameron Evans"
    presence={{
      status: "away"
    }}
    secondaryText="Away"
  />
        </Option>
        <Option text="Wanda Howard">
          <Persona
    avatar={{ color: "colorful", "aria-hidden": true }}
    name="Wanda Howard"
    presence={{
      status: "out-of-office"
    }}
    secondaryText="Out of office"
  />
        </Option>
      </Combobox>
    </div>;
};

export default ComplexOptions;
