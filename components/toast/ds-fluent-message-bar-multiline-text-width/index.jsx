import React from "react";
import { Button } from "@fluentui/react-button";
import { Link } from "@fluentui/react-link";
import { MessageBar, MessageBarActions, MessageBarBody, MessageBarTitle } from "@fluentui/react-message-bar";
import { DismissRegular } from "@fluentui/react-icons/svg/dismiss";
export const MultilineTextWidth = () => <MessageBar layout="multiline">
    <MessageBarBody>
      <MessageBarTitle>Descriptive title</MessageBarTitle>
      Message providing information to the user with actionable insights. Message providing information to the user with
      actionable insights. Message providing information to the user with actionable insights. <Link>Link</Link>
    </MessageBarBody>
    <MessageBarActions
  containerAction={<Button aria-label="dismiss" appearance="transparent" icon={<DismissRegular />} />}
>
      <Button>Action</Button>
      <Button>Action</Button>
    </MessageBarActions>
  </MessageBar>;

export default MultilineTextWidth;
