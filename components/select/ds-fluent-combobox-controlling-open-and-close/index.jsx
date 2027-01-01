import * as React from "react";
import { Checkbox } from "@fluentui/react-checkbox";
import { Combobox, Option } from "@fluentui/react-combobox";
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
export const ControllingOpenAndClose = (props) => {
  const comboId = useId("combo-default");
  const options = ["Cat", "Dog", "Ferret", "Fish", "Hamster", "Snake"];
  const styles = useStyles();
  const [open, setOpen] = React.useState(false);
  const handleOpenChange = (e, data) => setOpen(data.open);
  const onChange = (e, data) => setOpen(!!data.checked);
  return <div className={styles.root}>
      <Checkbox value="open" name="state" label="open" capture="user" checked={open} onChange={onChange} />
      <label id={comboId}>Best pet</label>
      <Combobox
    aria-labelledby={comboId}
    placeholder="Select an animal"
    open={open}
    onOpenChange={handleOpenChange}
    {...props}
  >
        {options.map((option) => <Option key={option} disabled={option === "Ferret"}>
            {option}
          </Option>)}
      </Combobox>
    </div>;
};

export default ControllingOpenAndClose;
