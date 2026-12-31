import React, { useRef } from "react";
import { useFocusTrap, ButtonGroup, Button, IconButton, Overlay, Text, TextInput, ActionMenu, ActionList } from "@primer/react";
import { TriangleDownIcon } from "@primer/octicons-react";
import classes from "./Overlay.features.stories.module.css";

const Story = ({ role, open }) => {
    const [overlayOpen, setOverlayOpen] = React.useState(false);
    const buttonRef = useRef(null);
    const containerRef = useRef(null);
    const durations = ["days", "weeks"];
    const [duration, setDuration] = React.useState(durations[0]);
    useFocusTrap({ containerRef, disabled: !overlayOpen, returnFocusRef: buttonRef });
    return <div>
        <ButtonGroup>
          <Button>Add iteration</Button>
          <IconButton
      aria-label="Add custom iteration"
      ref={buttonRef}
      onClick={() => setOverlayOpen(!overlayOpen)}
      icon={TriangleDownIcon}
    />
        </ButtonGroup>
        {(overlayOpen || open) && <Overlay
      width="auto"
      onEscape={() => setOverlayOpen(false)}
      onClickOutside={() => setOverlayOpen(false)}
      returnFocusRef={buttonRef}
      ignoreClickRefs={[buttonRef]}
      top={60}
      left={16}
      role={role}
      aria-modal={role === "dialog" ? "true" : void 0}
      aria-label={role === "dialog" ? "Add iteration" : void 0}
      ref={containerRef}
      preventOverflow={false}
    >
            <form
      onSubmit={() => setOverlayOpen(false)}
      className={classes.FormContainer}
      aria-label="Set Duration Form"
    >
              <div className={classes.FormRow}>
                <Text className={classes.MediumTextMuted}>Duration:</Text>
                <TextInput defaultValue={2} aria-label="Duration" />
                <ActionMenu>
                  <ActionMenu.Button style={{ width: 200 }} aria-label="Change duration unit">
                    {duration}
                  </ActionMenu.Button>
                  <ActionMenu.Overlay>
                    <ActionList selectionVariant="single">
                      {durations.map((item) => <ActionList.Item key={item} selected={item === duration} onSelect={() => setDuration(item)}>
                          {item}
                        </ActionList.Item>)}
                    </ActionList>
                  </ActionMenu.Overlay>
                </ActionMenu>
              </div>
              <ActionList.Divider />
              <div className={classes.FormActions}>
                <Button>Cancel</Button>
                <Button variant="primary">Add</Button>
              </div>
            </form>
          </Overlay>}
      </div>;
  };
export default function Example(){return <Story {...{}}/>;}
