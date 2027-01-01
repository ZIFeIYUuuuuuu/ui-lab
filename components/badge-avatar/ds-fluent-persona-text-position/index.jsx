import React from "react";
import { makeStyles } from "@griffel/react";
import { Persona } from "@fluentui/react-persona";
const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    justifyItems: "center"
  }
});
export const TextPosition = () => {
  const styles = useStyles();
  return <div className={styles.root}>
      <Persona textPosition="after" name="Kevin Sturgis" presence={{ status: "available" }} secondaryText="Available" />
      <Persona textPosition="below" name="Kevin Sturgis" presence={{ status: "available" }} secondaryText="Available" />
      <Persona
    textPosition="before"
    name="Kevin Sturgis"
    presence={{ status: "available" }}
    secondaryText="Available"
  />
    </div>;
};

export default TextPosition;
