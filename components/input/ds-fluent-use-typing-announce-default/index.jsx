import * as React from "react";
import { AriaLiveAnnouncer, useTypingAnnounce } from "@fluentui/react-aria";
import { Field } from "@fluentui/react-field";
import { Input } from "@fluentui/react-input";
import { useId } from "@fluentui/react-utilities";
export const Default = () => {
  const [overLimit, setOverLimit] = React.useState(false);
  const announceId = useId("charLimit");
  const { typingAnnounce, inputRef } = useTypingAnnounce();
  const onChange = (_, data) => {
    setOverLimit(data.value.length > 20);
    if (data.value.length > 20) {
      typingAnnounce("You have reached the maximum character limit", { batchId: announceId });
    }
  };
  return <AriaLiveAnnouncer>
      <Field label="A field with a maxlength of 20" validationState={overLimit ? "error" : void 0}>
        <Input onChange={onChange} ref={inputRef} />
      </Field>
    </AriaLiveAnnouncer>;
};

export default Default;
