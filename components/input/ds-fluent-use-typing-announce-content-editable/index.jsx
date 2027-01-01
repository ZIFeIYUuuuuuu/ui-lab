import * as React from "react";
import { AriaLiveAnnouncer, useTypingAnnounce } from "@fluentui/react-aria";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { useId } from "@fluentui/react-utilities";
const useStyles = makeStyles({
  contentEditable: {
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: "4px",
    padding: "0.5em"
  }
});
const charCountMessage = (count) => {
  const threshold = 10;
  const maxLength = 100;
  if (count >= maxLength) {
    return `You have reached the maximum character limit, ${maxLength}`;
  } else if (maxLength - count === 1) {
    return `You have 1 character remaining`;
  } else if (maxLength - count <= threshold) {
    return `You have ${maxLength - count} characters remaining`;
  } else {
    return void 0;
  }
};
export const ContentEditable = () => {
  const [count, setCount] = React.useState(0);
  const styles = useStyles();
  const announceId = useId("charCount");
  const { typingAnnounce, inputRef } = useTypingAnnounce();
  const onInput = (ev) => {
    const charCount = ev.target.textContent?.length ?? 0;
    setCount(charCount);
    const message = charCountMessage(charCount);
    if (message) {
      typingAnnounce(message, { batchId: announceId });
    }
  };
  return <AriaLiveAnnouncer>
      <Field label="A contenteditable div with a maxlength of 100" hint={`${count}/100`}>
        {(fieldProps) => <span contentEditable ref={inputRef} onInput={onInput} className={styles.contentEditable} {...fieldProps} />}
      </Field>
    </AriaLiveAnnouncer>;
};

export default ContentEditable;
