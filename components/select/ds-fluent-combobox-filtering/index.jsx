import * as React from "react";
import { Combobox, useComboboxFilter } from "@fluentui/react-combobox";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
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
const options = [
  { children: "Alligator", value: "Alligator" },
  { children: "Bee", value: "Bee" },
  { children: "Bird", value: "Bird" },
  { children: "Cheetah", disabled: true, value: "Cheetah" },
  { children: "Dog", value: "Dog" },
  { children: "Dolphin", value: "Dolphin" },
  { children: "Ferret", value: "Ferret" },
  { children: "Firefly", value: "Firefly" },
  { children: "Fish", value: "Fish" },
  { children: "Goat", value: "Goat" },
  { children: "Horse", value: "Horse" },
  { children: "Lion", value: "Lion" }
];
export const Filtering = () => {
  const comboId = useId();
  const styles = useStyles();
  const [query, setQuery] = React.useState("");
  const children = useComboboxFilter(query, options, {
    noOptionsMessage: "No animals match your search."
  });
  const onOptionSelect = (e, data) => {
    setQuery(data.optionText ?? "");
  };
  return <div className={styles.root}>
      <label id={comboId}>Best pet</label>
      <Combobox
    onOptionSelect={onOptionSelect}
    aria-labelledby={comboId}
    placeholder="Select an animal"
    onChange={(ev) => setQuery(ev.target.value)}
    value={query}
  >
        {children}
      </Combobox>
    </div>;
};

export default Filtering;
