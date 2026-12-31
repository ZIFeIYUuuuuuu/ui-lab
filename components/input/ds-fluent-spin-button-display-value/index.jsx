import * as React from "react";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { useId } from "@fluentui/react-utilities";
import { Label } from "@fluentui/react-label";
import { SpinButton } from "@fluentui/react-spinbutton";
const useLayoutStyles = makeStyles({
  base: {
    display: "flex",
    flexDirection: "column",
    maxWidth: "500px",
    "> label": {
      marginBottom: tokens.spacingVerticalXXS
    }
  }
});
export const DisplayValue = () => {
  const formatter = (value) => {
    return `$${value}`;
  };
  const parser = (formattedValue) => {
    if (formattedValue === null) {
      return NaN;
    }
    return parseFloat(formattedValue.replace("$", ""));
  };
  const onSpinButtonChange = (_ev, data) => {
    if (data.value !== void 0 && data.value !== null) {
      setSpinButtonValue(data.value);
      setSpinButtonDisplayValue(formatter(data.value));
    } else if (data.displayValue !== void 0) {
      const newValue = parser(data.displayValue);
      if (!Number.isNaN(newValue)) {
        setSpinButtonValue(newValue);
        setSpinButtonDisplayValue(formatter(newValue));
      } else {
        setSpinButtonValue(null);
        setSpinButtonDisplayValue("(null)");
      }
    }
  };
  const layoutStyles = useLayoutStyles();
  const id = useId();
  const [spinButtonValue, setSpinButtonValue] = React.useState(1);
  const [spinButtonDisplayValue, setSpinButtonDisplayValue] = React.useState(formatter(1));
  return <div className={layoutStyles.base}>
      <Label htmlFor={id}>Display Value</Label>
      <SpinButton value={spinButtonValue} displayValue={spinButtonDisplayValue} onChange={onSpinButtonChange} id={id} />
    </div>;
};

export default DisplayValue;
