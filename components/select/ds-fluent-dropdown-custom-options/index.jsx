import React from "react";
import { Dropdown, Option, OptionGroup } from "@fluentui/react-combobox";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
import { AnimalCat24Filled } from "@fluentui/react-icons/svg/animal-cat";
import { AnimalDog24Filled } from "@fluentui/react-icons/svg/animal-dog";
import { AnimalRabbit24Filled } from "@fluentui/react-icons/svg/animal-rabbit";
import { AnimalTurtle24Filled } from "@fluentui/react-icons/svg/animal-turtle";
import { FoodFish24Filled } from "@fluentui/react-icons/svg/food-fish";
import { CheckboxChecked24Regular } from "@fluentui/react-icons/svg/checkbox-checked";
const animalIcons = {
  Cat: AnimalCat24Filled,
  Dog: AnimalDog24Filled,
  Rabbit: AnimalRabbit24Filled,
  Turtle: AnimalTurtle24Filled,
  Fish: FoodFish24Filled
};
const useCustomOptionStyles = makeStyles({
  option: {
    display: "flex",
    alignItems: "center",
    gap: "5px"
  },
  icon: { flex: "0 0 auto" },
  text: { flex: "1 1 auto" }
});
const CustomOption = (props) => {
  const { animal, ...optionProps } = props;
  const Icon = animalIcons[animal];
  const styles = useCustomOptionStyles();
  return <Option text={animal} className={styles.option} checkIcon={<CheckboxChecked24Regular />} {...optionProps}>
      <Icon className={styles.icon} />
      <span className={styles.text}>{animal}</span>
    </Option>;
};
const CustomOptionGroup = (props) => {
  const { label, options, ...optionGroupProps } = props;
  const labelSlot = typeof label === "object" ? label : { children: label };
  return <OptionGroup label={{ style: { fontStyle: "italic" }, ...labelSlot }} {...optionGroupProps}>
      {options.map((option) => <CustomOption key={option} animal={option} />)}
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
  },
  listbox: {
    maxHeight: "200px"
  }
});
export const CustomOptions = (props) => {
  const dropdownId = useId("dropdown");
  const land = ["Cat", "Dog", "Rabbit"];
  const water = ["Fish", "Turtle"];
  const styles = useStyles();
  return <div className={styles.root}>
      <label htmlFor={dropdownId}>Best pet</label>
      <Dropdown id={dropdownId} listbox={{ className: styles.listbox }} placeholder="Select an animal" {...props}>
        <CustomOptionGroup label="Land" options={land} />
        <CustomOptionGroup label="Sea" options={water} />
      </Dropdown>
    </div>;
};

export default CustomOptions;
