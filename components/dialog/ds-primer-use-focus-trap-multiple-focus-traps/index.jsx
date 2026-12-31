import React, { useEffect } from "react";
import { useFocusTrap, Stack, Flash, Text, Button } from "@primer/react";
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
  const [trapEnabled1, setTrapEnabled1] = React.useState(false);
  const [trapEnabled2, setTrapEnabled2] = React.useState(false);
  const { containerRef: containerRef1 } = useFocusTrap({ disabled: !trapEnabled1 });
  const { containerRef: containerRef2 } = useFocusTrap({ disabled: !trapEnabled2 });
  const keyListener = React.useCallback(
    (event) => {
      if (event.key === "1") {
        setTrapEnabled1(!trapEnabled1);
      }
      if (event.key === "2") {
        setTrapEnabled2(!trapEnabled2);
      }
    },
    [trapEnabled1, trapEnabled2]
  );
  useEffect(() => {
    document.addEventListener("keydown", keyListener, { capture: true });
    return () => {
      document.removeEventListener("keydown", keyListener, { capture: true });
    };
  }, [keyListener]);
  return <>
      <HelperGlobalStyling />
      <Stack direction="vertical" gap="normal">
        <Flash style={{ marginBottom: "var(--base-size-12)" }}>
          This story demonstrates the global nature of focus traps. When a focus trap is enabled, if there is already an
          active focus trap, it becomes suspended and pushed onto a stack. Once the newly-active focus trap is disabled,
          the most recently-suspended trap will reactivate. Suspended focus traps can be disabled, causing them to be
          removed from the stack of suspended traps.
        </Flash>
        <div className={classes.Legend}>
          Legend
          <Stack direction="horizontal" gap="condensed" align="center">
            <div className={classes.LegendItem} />
            <Text> - Inactive</Text>
          </Stack>
          <Stack direction="horizontal" gap="condensed" align="center">
            <div className={`${classes.LegendItem} ${classes.LegendItemSuspended}`} />
            <Text> - Suspended</Text>
          </Stack>
          <Stack direction="horizontal" gap="condensed" align="center">
            <div className={`${classes.LegendItem} ${classes.LegendItemActive}`} />
            <Text> - Active</Text>
          </Stack>
        </div>
        <MarginButton>Apple</MarginButton>
        <MarginButton>Banana</MarginButton>
        <MarginButton>Cantaloupe</MarginButton>
        <div className={classes.TrapZoneSmall} ref={containerRef1}>
          <strong>
            Trap zone ({trapEnabled1 ? "enabled" : "disabled"})! Press <code>1</code> to toggle.
          </strong>
          <Stack direction="vertical" gap="normal">
            <MarginButton>Durian</MarginButton>
            <MarginButton>Elderberry</MarginButton>
            <MarginButton>Fig</MarginButton>
          </Stack>
        </div>
        <MarginButton>Grapefruit</MarginButton>
        <MarginButton>Honeydew</MarginButton>
        <MarginButton>Jackfruit</MarginButton>
        <div className={classes.TrapZoneSmall} ref={containerRef2}>
          <strong>
            Trap zone ({trapEnabled2 ? "enabled" : "disabled"})! Press <code>2</code> to toggle.
          </strong>
          <Stack direction="vertical" gap="normal">
            <MarginButton>Kiwi</MarginButton>
            <MarginButton>Lemon</MarginButton>
            <MarginButton>Mango</MarginButton>
          </Stack>
        </div>
        <MarginButton>Nectarine</MarginButton>
        <MarginButton>Orange</MarginButton>
        <MarginButton>Peach</MarginButton>
      </Stack>
    </>;
};
export default Example;
