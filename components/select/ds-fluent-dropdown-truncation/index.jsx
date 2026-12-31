import * as React from "react";
import { Dropdown, Option } from "@fluentui/react-combobox";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
const useStyles = makeStyles({
  root: {
    // Stack the label above the field with a gap
    display: "grid",
    gridTemplateRows: "repeat(1fr)",
    justifyItems: "start",
    gap: "2px",
    maxWidth: "200px"
  },
  listbox: {
    maxHeight: "200px"
  },
  // these styles wrap the value text within the dropdown button and cause it to truncate
  truncatedText: {
    overflowX: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  },
  // these styles allow option text to break and wrap on long words, e.g. emails
  optionText: {
    overflow: "hidden",
    overflowWrap: "break-word"
  }
});
export const TruncatedValue = (props) => {
  const dropdownId = useId("dropdown");
  const options = [
    "Cat",
    "Caterpillar",
    "Corgi",
    "Chupacabra",
    "Dog",
    "Ferret",
    "Fish",
    "Fox",
    "Hamster",
    "Snake",
    "SuperLongName_123456789_SomeMoreStuffToMakeItLonger@fluentui.dev",
    "Screaming hairy armadillo (Chaetophractus vellerosus)"
  ];
  const styles = useStyles();
  const placeholder = "Select an animal";
  const defaultValue = options[11];
  const [value, setValue] = React.useState(defaultValue);
  return <div className={styles.root}>
      <label htmlFor={dropdownId}>Best pet</label>
      <Dropdown
    id={dropdownId}
    listbox={{ className: styles.listbox }}
    button={<span className={styles.truncatedText}>{value}</span>}
    onOptionSelect={(e, data) => setValue(data.optionText ?? placeholder)}
    defaultSelectedOptions={[defaultValue]}
    defaultValue={defaultValue}
    {...props}
  >
        {options.map((option) => <Option key={option} text={option} disabled={option === "Ferret"}>
            <span className={styles.optionText}>{option}</span>
          </Option>)}
      </Dropdown>
    </div>;
};

export default TruncatedValue;
