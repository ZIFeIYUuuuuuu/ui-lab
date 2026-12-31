import * as React from "react";
import { DismissRegular } from "@fluentui/react-icons/svg/dismiss";
import { MessageBar, MessageBarActions, MessageBarTitle, MessageBarBody, MessageBarGroup } from "@fluentui/react-message-bar";
import { Button } from "@fluentui/react-button";
import { Link } from "@fluentui/react-link";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { Field } from "@fluentui/react-field";
import { RadioGroup, Radio } from "@fluentui/react-radio";
const useStyles = makeStyles({
  controlsContainer: {
    display: "flex",
    flexDirection: "row"
  },
  messageBarGroup: {
    padding: tokens.spacingHorizontalMNudge,
    display: "flex",
    flexDirection: "column",
    marginTop: "10px",
    gap: "10px",
    height: "300px",
    overflow: "auto",
    border: `2px solid ${tokens.colorBrandForeground1}`
  },
  field: {
    flexGrow: 1,
    alignItems: "center",
    gridTemplateColumns: "max-content auto"
  },
  buttonGroup: {
    display: "flex",
    gap: "5px"
  }
});
const intents = ["info", "warning", "error", "success"];
export const Animation = () => {
  const styles = useStyles();
  const counterRef = React.useRef(0);
  const [animate, setAnimate] = React.useState("both");
  const [messages, setMessages] = React.useState([]);
  const addMessage = () => {
    const intent = intents[Math.floor(Math.random() * intents.length)];
    const newMessage = { intent, id: counterRef.current++ };
    setMessages((s) => [newMessage, ...s]);
  };
  const clearMessages = () => setMessages([]);
  const dismissMessage = (messageId) => setMessages((s) => s.filter((entry) => entry.id !== messageId));
  return <div>
      <div className={styles.controlsContainer}>
        <Field className={styles.field} label="Select animation type:" orientation="horizontal">
          <RadioGroup
    layout="horizontal"
    onChange={(_, { value }) => setAnimate(value)}
    value={animate}
  >
            <Radio label="both" value="both" />
            <Radio label="exit-only" value="exit-only" />
          </RadioGroup>
        </Field>

        <div className={styles.buttonGroup}>
          <Button appearance="primary" onClick={addMessage}>
            Add message
          </Button>
          <Button onClick={clearMessages}>Clear</Button>
        </div>
      </div>

      <MessageBarGroup animate={animate} className={styles.messageBarGroup}>
        {messages.map(({ intent, id }) => <MessageBar key={`${intent}-${id}`} intent={intent}>
            <MessageBarBody>
              <MessageBarTitle>Descriptive title</MessageBarTitle>
              Message providing information to the user with actionable insights. <Link>Link</Link>
            </MessageBarBody>
            <MessageBarActions
    containerAction={<Button
      onClick={() => dismissMessage(id)}
      aria-label="dismiss"
      appearance="transparent"
      icon={<DismissRegular />}
    />}
  />
          </MessageBar>)}
      </MessageBarGroup>
    </div>;
};

export default Animation;
