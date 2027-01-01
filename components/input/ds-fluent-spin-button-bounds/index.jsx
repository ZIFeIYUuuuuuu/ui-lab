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
export const Bounds = () => {
  const layoutStyles = useLayoutStyles();
  const id = useId();
  return <div className={layoutStyles.base}>
      <Label htmlFor={id}>Bounded SpinButton</Label>
      <SpinButton defaultValue={10} min={0} max={20} id={id} />
      <p>min: 0, max: 20</p>
    </div>;
};

export default Bounds;
