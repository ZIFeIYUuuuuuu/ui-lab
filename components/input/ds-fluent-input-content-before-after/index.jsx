import React from "react";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
import { Body1, Text } from "@fluentui/react-text";
import { Button } from "@fluentui/react-button";
import { Input } from "@fluentui/react-input";
import { Label } from "@fluentui/react-label";
import { PersonRegular } from "@fluentui/react-icons/svg/person";
import { MicRegular } from "@fluentui/react-icons/svg/mic";
const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    // Prevent the example from taking the full width of the page (optional)
    maxWidth: "400px",
    // Stack the label above the field (with 2px gap per the design system)
    "> div": { display: "flex", flexDirection: "column", gap: "2px" }
  }
});
const MicButton = (props) => {
  return <Button {...props} appearance="transparent" icon={<MicRegular />} size="small" />;
};
export const ContentBeforeAfter = () => {
  const styles = useStyles();
  const beforeId = useId("content-before");
  const afterId = useId("content-after");
  const beforeAndAfterId = useId("content-before-and-after");
  const beforeLabelId = useId("before-label");
  const afterLabelId = useId("after-label");
  return <div className={styles.root}>
      <div>
        <Label htmlFor={beforeId}>Full name</Label>
        <Input contentBefore={<PersonRegular />} id={beforeId} />
        <Body1>
          An input with a decorative icon in the <code>contentBefore</code> slot.
        </Body1>
      </div>

      <div>
        <Label htmlFor={afterId}>First name</Label>
        <Input contentAfter={<MicButton aria-label="Enter by voice" />} id={afterId} />
        <Body1>
          An input with a button in the <code>contentAfter</code> slot.
        </Body1>
      </div>

      <div>
        <Label htmlFor={beforeAndAfterId}>Amount to pay</Label>
        <Input
    contentBefore={<Text size={400} id={beforeLabelId}>
              $
            </Text>}
    contentAfter={<Text size={400} id={afterLabelId}>
              .00
            </Text>}
    aria-labelledby={`${beforeAndAfterId} ${beforeLabelId} ${afterLabelId}`}
    id={beforeAndAfterId}
  />
        <Body1>
          An input with a presentational value in the <code>contentBefore</code> slot and another presentational value
          in the <code>contentAfter</code> slot.
        </Body1>
      </div>
    </div>;
};

export default ContentBeforeAfter;
