import React, { useState, useRef, useCallback } from "react";
import { Button, Dialog, Text } from "@primer/react";
import classes from "./Dialog.stories.module.css";

const bodyContent = <Text className={classes.SmallParagraphText} as="p">
    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque sollicitudin mauris maximus elit sagittis, nec
    lobortis ligula elementum. Nam iaculis, urna nec lobortis posuere, eros urna venenatis eros, vel accumsan turpis
    nunc vitae enim. Maecenas et lorem lectus. Vivamus iaculis tortor eget ante placerat, nec posuere nisl tincidunt.
    Cras condimentum ante in accumsan ultricies. Morbi quis porta est, sit amet congue augue. Lorem ipsum dolor sit
    amet, consectetur adipiscing elit. Ut consequat nunc id quam tempus, id tincidunt neque venenatis. Mauris fringilla
    tempor est, vitae fermentum enim elementum vitae. Nullam eleifend odio ut porta efficitur. Phasellus luctus tempus
    posuere.
  </Text>;

const Example = () => {
    const [isOpen, setIsOpen] = useState(true);
    const buttonRef = useRef(null);
    const onDialogClose = useCallback(() => setIsOpen(false), []);
    return <>
        <Button ref={buttonRef} onClick={() => setIsOpen(true)}>
          Show dialog
        </Button>
        {isOpen && <Dialog title="My Dialog" onClose={onDialogClose} position={{ narrow: "fullscreen", regular: "center" }}>
            {bodyContent}
          </Dialog>}
      </>;
  };
export default Example;
