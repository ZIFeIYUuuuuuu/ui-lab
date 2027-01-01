import * as React from "react";
import { Checkbox } from "@fluentui/react-checkbox";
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
    maxWidth: "400px"
  }
});
export const ControllingOpenAndClose = () => {
  const styles = useStyles();
  const [open, setOpen] = React.useState(false);
  const handleOpenChange = (e, data) => setOpen(data.open);
  const onChange = (e, data) => setOpen(!!data.checked);
  const dropdownId = useId("dropdown");
  const options = ["Cat", "Caterpillar", "Corgi", "Chupacabra", "Dog", "Ferret", "Fish", "Fox", "Hamster", "Snake"];
  return <div className={styles.root}>
      <Checkbox value="open" name="state" label="open" checked={open} onChange={onChange} />
      <label htmlFor={dropdownId}>Best pet</label>
      <Dropdown id={dropdownId} placeholder="Select an animal" open={open} onOpenChange={handleOpenChange}>
        {options.map((option) => <Option key={option} disabled={option === "Ferret"}>
            {option}
          </Option>)}
      </Dropdown>
    </div>;
};

export default ControllingOpenAndClose;
