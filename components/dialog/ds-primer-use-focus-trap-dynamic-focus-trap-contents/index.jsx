import React, { useCallback, useEffect } from "react";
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
function useKeyPressListener(key, handler, capture = false) {
  const listener = useCallback(
    (event) => {
      if (event.key === key) {
        handler();
      }
    },
    [key, handler]
  );
  useEffect(() => {
    document.addEventListener("keypress", listener, { capture });
    return () => {
      document.removeEventListener("keypress", listener, { capture });
    };
  }, [listener, capture]);
}
function ToggleableButton({ name }) {
  const [showButton, setShowButton] = React.useState(true);
  const key = name.substr(0, 1).toLowerCase();
  useKeyPressListener(
    key,
    useCallback(() => setShowButton(!showButton), [showButton])
  );
  return <span>
      {showButton ? <MarginButton>{name}</MarginButton> : <>{name} (Hidden) - </>}
      Press {key} to toggle
    </span>;
}

const Example = () => {
  const [trapEnabled, setTrapEnabled] = React.useState(false);
  const { containerRef } = useFocusTrap({ disabled: !trapEnabled });
  useKeyPressListener(
    " ",
    useCallback(() => setTrapEnabled(!trapEnabled), [trapEnabled])
  );
  return <>
      <HelperGlobalStyling />
      <Stack direction="vertical" gap="normal">
        <MarginButton>Apple</MarginButton>
        <MarginButton>Banana</MarginButton>
        <MarginButton>Cantaloupe</MarginButton>
        <div className={classes.TrapZone} ref={containerRef}>
          <strong>Trap zone! Press SPACE to {trapEnabled ? "deactivate" : "activate"}.</strong>
          <Stack direction="vertical" gap="normal">
            <ToggleableButton name="Durian" />
            <ToggleableButton name="Elderberry" />
            <ToggleableButton name="Fig" />
          </Stack>
        </div>
        <MarginButton>Grapefruit</MarginButton>
        <MarginButton>Honeydew</MarginButton>
        <MarginButton>Jackfruit</MarginButton>
      </Stack>
    </>;
};
export default Example;
