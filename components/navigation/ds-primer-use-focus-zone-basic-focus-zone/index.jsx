import React, { useState, useCallback } from "react";
import { useFocusZone, Button } from "@primer/react";
import classes from "./FocusZone.stories.module.css";

const MarginButton = ({ children, ...props }) => <Button className={classes.MarginButton} {...props}>
    {children}
  </Button>;

const Example = () => {
  const [lastKey, setLastKey] = useState("none");
  const reportKey = useCallback((event) => {
    setLastKey(event.key);
  }, []);
  const [fzEnabled, setFzEnabled] = useState(true);
  const { containerRef } = useFocusZone({ disabled: !fzEnabled }, [fzEnabled]);
  const toggleFz = useCallback(() => {
    setFzEnabled(!fzEnabled);
  }, [fzEnabled]);
  return <>
      <div className={classes.FlexColumnContainer} onKeyDownCapture={reportKey}>
        <div className={classes.AbsoluteTopRight}>Last key pressed: {lastKey}</div>
        <Button variant={fzEnabled ? "danger" : "primary"} onClick={toggleFz} className={classes.MarginBottom3}>
          {fzEnabled ? "Disable" : "Enable"} Focus Zone
        </Button>
        <MarginButton>Apple</MarginButton>
        <MarginButton>Banana</MarginButton>
        <MarginButton>Cantaloupe</MarginButton>
        <div className={classes.BorderedContainer} ref={containerRef}>
          <strong>Use Up Arrow, Down Arrow, Home, and End to move focus within this box.</strong>
          <div className={classes.FlexColumnContainer}>
            <MarginButton>Durian</MarginButton>
            <MarginButton>Elderberry</MarginButton>
            <MarginButton>Fig</MarginButton>
          </div>
        </div>
        <MarginButton>Kiwi</MarginButton>
        <MarginButton>Lemon</MarginButton>
        <MarginButton>Mango</MarginButton>
      </div>
    </>;
};
export default Example;
