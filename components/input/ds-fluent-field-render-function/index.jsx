import React from "react";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { AnimalCat24Regular } from "@fluentui/react-icons/svg/animal-cat";
const useCatInputStyles = makeStyles({
  root: {
    display: "flex",
    alignItems: "center",
    columnGap: "4px"
  }
});
const CatInput = (props) => {
  const styles = useCatInputStyles();
  return <div className={styles.root}>
      <AnimalCat24Regular />
      <input {...props} />
    </div>;
};
export const RenderFunction = () => <Field label="Third party input" hint="Use a render function to properly associate the label with the control.">
    {(fieldProps) => <CatInput {...fieldProps} />}
  </Field>;

export default RenderFunction;
