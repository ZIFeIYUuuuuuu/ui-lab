import React, { useEffect } from "react";
import { useFocusTrap, Stack, Button } from "@primer/react";
import classes from "./FocusTrap.stories.module.css";

const HelperGlobalStyling = () => <style>
    {`
      *:focus {
        outline: 2px solid var(--bgColor-accent-emphasis) !important;
      }
      [data-focus-trap='active'] {
        background-color: var(--bgColor-success-muted);
      }
      [data-focus-trap='suspended'] {
        background-color: var(--bgColor-attention-muted);
      }
    `}
  </style>;
const MarginButton = ({ children, ...props }) => <Button className={classes.MarginButton} {...props}>
    {children}
  </Button>;

const Example = () => {
  const [trapEnabled, setTrapEnabled] = React.useState(false);
  const { containerRef } = useFocusTrap({ disabled: !trapEnabled });
  const spaceListener = React.useCallback(
    (event) => {
      if (event.key === " ") {
        setTrapEnabled(!trapEnabled);
      }
    },
    [trapEnabled]
  );
  useEffect(() => {
    document.addEventListener("keypress", spaceListener);
    return () => {
      document.removeEventListener("keypress", spaceListener);
    };
  }, [spaceListener]);
  return <>
      <HelperGlobalStyling />
      <Stack direction="vertical" gap="normal">
        <MarginButton>Apple</MarginButton>
        <MarginButton>Banana</MarginButton>
        <MarginButton>Cantaloupe</MarginButton>
        <div className={classes.TrapZone} ref={containerRef}>
          <strong>Trap zone! Press SPACE to {trapEnabled ? "deactivate" : "activate"}.</strong>
          <Stack direction="vertical" gap="normal">
            <MarginButton>Durian</MarginButton>
            <MarginButton>Elderberry</MarginButton>
            <MarginButton>Fig</MarginButton>
          </Stack>
        </div>
        <MarginButton>Grapefruit</MarginButton>
        <MarginButton>Honeydew</MarginButton>
        <MarginButton>Jackfruit</MarginButton>
      </Stack>
    </>;
};
export default Example;
