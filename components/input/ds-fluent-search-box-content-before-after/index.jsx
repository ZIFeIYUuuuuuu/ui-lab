import React from "react";
import { Button } from "@fluentui/react-button";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { SearchBox } from "@fluentui/react-search";
import { Text } from "@fluentui/react-text";
import { tokens } from "@fluentui/react-theme";
import { PersonRegular } from "@fluentui/react-icons/svg/person";
import { MicRegular } from "@fluentui/react-icons/svg/mic";
const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column"
  },
  fieldWrapper: {
    padding: `${tokens.spacingVerticalMNudge} ${tokens.spacingHorizontalMNudge}`
  }
});
const MicButton = (props) => {
  return <Button {...props} appearance="transparent" icon={<MicRegular />} size="small" />;
};
export const ContentBeforeAfter = () => {
  const styles = useStyles();
  return <div className={styles.root}>
      <Field
    className={styles.fieldWrapper}
    label="Search by name"
    hint={<>
            A SearchBox with a custom icon in the <code>contentBefore</code> slot.
          </>}
  >
        <SearchBox contentBefore={<PersonRegular />} />
      </Field>

      <Field
    className={styles.fieldWrapper}
    label="Search by voice"
    hint={<>
            A SearchBox with a button in the <code>contentAfter</code> slot.
          </>}
  >
        <SearchBox contentAfter={<MicButton aria-label="Search by voice" />} />
      </Field>

      <Field
    className={styles.fieldWrapper}
    label="Search with filter"
    hint={<>
            A SearchBox with a presentational value in the <code>contentBefore</code> slot and another presentational
            value in the <code>contentAfter</code> slot.
          </>}
  >
        <SearchBox contentBefore={<Text size={400}>Search:</Text>} contentAfter={<Text size={400}>Filter</Text>} />
      </Field>
    </div>;
};

export default ContentBeforeAfter;
