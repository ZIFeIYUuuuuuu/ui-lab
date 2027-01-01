import React from "react";
import { MessageBar, MessageBarTitle, MessageBarBody } from "@fluentui/react-message-bar";
import { Link } from "@fluentui/react-link";
import { makeStyles } from "@griffel/react";
const useClasses = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  }
});
const intents = ["info", "warning", "error", "success"];
export const Intent = () => {
  const classes = useClasses();
  return <div className={classes.container}>
      {intents.map((intent) => <MessageBar key={intent} intent={intent}>
          <MessageBarBody>
            <MessageBarTitle>Intent {intent}</MessageBarTitle>
            Message providing information to the user with actionable insights. <Link>Link</Link>
          </MessageBarBody>
        </MessageBar>)}
    </div>;
};

export default Intent;
