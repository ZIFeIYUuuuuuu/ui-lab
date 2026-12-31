import React, { useState, useCallback, useRef } from "react";
import { useFocusZone, Button } from "@primer/react";
import classes from "./FocusZone.stories.module.css";

const MarginButton = ({ children, ...props }) => <Button className={classes.MarginButton} {...props}>
    {children}
  </Button>;
function getSiblingIndex(element) {
  let child = element;
  let i = 0;
  while ((child = child.previousElementSibling) != null) {
    ++i;
  }
  return i;
}

const Example = () => {
  const [lastKey, setLastKey] = useState("none");
  const reportKey = useCallback((event) => {
    setLastKey(event.key);
  }, []);
  const containerRef = useRef(null);
  const getNextFocusable = useCallback(
    (direction, from, event) => {
      const toEnd = direction === "start" || direction === "end";
      if (from && containerRef.current) {
        const currentIndex = getSiblingIndex(from);
        let nextIndex = currentIndex;
        if (["End", "ArrowRight"].includes(event.key)) {
          while (nextIndex % 3 !== 2) {
            nextIndex += 1;
            if (!toEnd) {
              break;
            }
          }
        }
        if (["Home", "ArrowLeft"].includes(event.key)) {
          while (nextIndex % 3 !== 0) {
            nextIndex -= 1;
            if (!toEnd) {
              break;
            }
          }
        }
        if (event.key === "ArrowUp") {
          while (nextIndex - 3 >= 0) {
            nextIndex -= 3;
            if (!toEnd) {
              break;
            }
          }
        }
        if (event.key === "ArrowDown") {
          while (nextIndex + 3 < 9) {
            nextIndex += 3;
            if (!toEnd) {
              break;
            }
          }
        }
        return containerRef.current.children[nextIndex];
      }
    },
    [containerRef]
  );
  useFocusZone({ containerRef, getNextFocusable });
  return <>
      <div className={classes.FlexColumnContainer} onKeyDownCapture={reportKey}>
        <div className={classes.AbsoluteTopRight}>Last key pressed: {lastKey}</div>
        <MarginButton>Apple</MarginButton>

        <div className={classes.BorderedContainer}>
          <strong>Use arrow keys to move focus within this box.</strong>
          <div className={classes.GridContainer} ref={containerRef}>
            <MarginButton>Banana</MarginButton>
            <MarginButton>Cantaloupe</MarginButton>
            <MarginButton>Durian</MarginButton>
            <MarginButton>Elderberry</MarginButton>
            <MarginButton>Fig</MarginButton>
            <MarginButton>Grapefruit</MarginButton>
            <MarginButton>Honeydew</MarginButton>
            <MarginButton>Jackfruit</MarginButton>
            <MarginButton>Kiwi</MarginButton>
          </div>
        </div>
        <MarginButton>Lemon</MarginButton>
        <MarginButton>Mango</MarginButton>
      </div>
    </>;
};
export default Example;
