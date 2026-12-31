import * as React from "react";
import { Combobox, Option } from "@fluentui/react-combobox";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
import { Persona } from "@fluentui/react-persona";
const useStyles = makeStyles({
  root: {
    // Stack the label above the field with a gap
    display: "grid",
    justifyItems: "start",
    gap: "20px",
    maxWidth: "400px"
  },
  field: {
    display: "grid",
    justifyItems: "start",
    gap: "2px"
  }
});
const optionData = [
  { text: "Katri Athokas", value: "kathok", presence: "available", secondaryText: "Available" },
  { text: "Elvia Atkins", value: "eatkins", presence: "busy", secondaryText: "Busy" },
  { text: "Cameron Evans", value: "cevans", presence: "away", secondaryText: "Away" },
  { text: "Wanda Howard", value: "whoward", presence: "out-of-office", secondaryText: "Out of office" }
];
export const Controlled = (props) => {
  const comboId = useId("combo-controlled");
  const styles = useStyles();
  const [selectedOptions, setSelectedOptions] = React.useState(["eatkins"]);
  const [value, setValue] = React.useState("Elvia Atkins");
  const [open, setOpen] = React.useState(false);
  const onOptionSelect = (ev, data) => {
    setSelectedOptions(data.selectedOptions);
    setValue(data.optionText ?? "");
  };
  const onInput = (ev) => {
    setValue(ev.target.value);
  };
  React.useEffect(() => {
    if (!open) {
      setValue(selectedOptions.join(", "));
    }
  }, [open, selectedOptions]);
  return <div className={styles.root}>
      <div className={styles.field}>
        <label htmlFor={`${comboId}-default`}>Schedule a meeting (default selection)</label>
        <Combobox id={`${comboId}-default`} {...props} defaultValue="Elvia Atkins" defaultSelectedOptions={["eatkins"]}>
          {optionData.map((opt) => <Option key={opt.value} text={opt.text} value={opt.value}>
              <Persona
    avatar={{ color: "colorful", "aria-hidden": true }}
    name={opt.text}
    presence={{
      status: opt.presence
    }}
    secondaryText={opt.secondaryText}
  />
            </Option>)}
        </Combobox>
      </div>

      <div className={styles.field}>
        <label htmlFor={`${comboId}-controlled`}>Schedule a meeting (controlled selection)</label>
        <Combobox
    id={`${comboId}-controlled`}
    {...props}
    value={value}
    selectedOptions={selectedOptions}
    onInput={onInput}
    onOptionSelect={onOptionSelect}
    onOpenChange={(_, data) => setOpen(data.open)}
  >
          {optionData.map((opt) => <Option key={opt.value} text={opt.text} value={opt.value}>
              <Persona
    avatar={{ color: "colorful", "aria-hidden": true }}
    name={opt.text}
    presence={{
      status: opt.presence
    }}
    secondaryText={opt.secondaryText}
  />
            </Option>)}
        </Combobox>
      </div>
    </div>;
};

export default Controlled;
