import React from "react";
import { Blankslate } from "@primer/react/experimental";
import { BookIcon } from "@primer/octicons-react";
import { ConfirmationDialog } from "@primer/react";

const Example = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const onDialogClose = React.useCallback(() => setIsOpen(false), []);
  return <>
      <Blankslate>
        <Blankslate.Visual>
          <BookIcon size="medium" />
        </Blankslate.Visual>
        <Blankslate.Heading>Blankslate heading</Blankslate.Heading>
        <Blankslate.Description>Use it to provide information when no dynamic content exists.</Blankslate.Description>
        <Blankslate.PrimaryAction onClick={() => setIsOpen(true)}>Primary action</Blankslate.PrimaryAction>
      </Blankslate>
      {isOpen ? <ConfirmationDialog
    title="Delete universe?"
    onClose={onDialogClose}
    confirmButtonContent="Delete it!"
    confirmButtonType="danger"
  >
          Deleting the universe could have disastrous effects, including but not limited to destroying all life on
          Earth.
        </ConfirmationDialog> : null}
    </>;
};
export default Example;
