import React from "react";
import { DismissRegular } from "@fluentui/react-icons/svg/dismiss";
import { MessageBar, MessageBarActions, MessageBarBody, MessageBarTitle } from "@fluentui/react-message-bar";
import { Button } from "@fluentui/react-button";
import { Link } from "@fluentui/react-link";
export const Actions = () => <MessageBar>
    <MessageBarBody>
      <MessageBarTitle>Descriptive title</MessageBarTitle>
      Message providing information to the user with actionable insights. <Link>Link</Link>
    </MessageBarBody>
    <MessageBarActions
  containerAction={<Button appearance="transparent" aria-label="Dismiss" icon={<DismissRegular />} />}
>
      <Button>Action</Button>
      <Button>Action</Button>
    </MessageBarActions>
  </MessageBar>;

export default Actions;
