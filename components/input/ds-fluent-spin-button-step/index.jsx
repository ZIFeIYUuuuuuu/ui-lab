import React from "react";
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
export const Step = () => {
  const layoutStyles = useLayoutStyles();
  const id = useId();
  return <div className={layoutStyles.base}>
      <Label htmlFor={id}>Step Size</Label>
      <SpinButton defaultValue={10} step={2} stepPage={20} id={id} />
    </div>;
};

export default Step;
