import React from "react";
import { Combobox, Option, OptionGroup } from "@fluentui/react-combobox";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
import { CheckmarkCircle20Filled } from "@fluentui/react-icons/svg/checkmark-circle";
const CustomOption = (props) => {
  return <Option {...props} checkIcon={<CheckmarkCircle20Filled />} />;
};
const CustomOptionGroup = (props) => {
  const { label, options, ...optionGroupProps } = props;
  const labelSlot = typeof label === "object" ? label : { children: label };
  return <OptionGroup label={{ style: { fontStyle: "italic" }, ...labelSlot }} {...optionGroupProps}>
      {options.map((option) => <CustomOption key={option} disabled={option === "Ferret"}>
          {option}
        </CustomOption>)}
    </OptionGroup>;
};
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
export const CustomOptions = (props) => {
  const comboId = useId("combo-default");
  const land = ["Cat", "Dog", "Ferret", "Hamster"];
  const water = ["Fish", "Jellyfish", "Octopus", "Seal"];
  const styles = useStyles();
  return <div className={styles.root}>
      <label id={comboId}>Best pet</label>
      <Combobox aria-labelledby={comboId} placeholder="Select an animal" {...props}>
        <CustomOptionGroup label="Land" options={land} />
        <CustomOptionGroup label="Sea" options={water} />
      </Combobox>
    </div>;
};

export default CustomOptions;
