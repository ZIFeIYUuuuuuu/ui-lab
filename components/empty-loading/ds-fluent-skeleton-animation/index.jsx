import React from "react";
import { Field } from "@fluentui/react-field";
import { Skeleton, SkeletonItem } from "@fluentui/react-skeleton";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
const useStyles = makeStyles({
  invertedWrapper: {
    backgroundColor: tokens.colorNeutralBackground1,
    paddingTop: "50px",
    paddingBottom: "50px"
  }
});
export const Animation = (props) => {
  const styles = useStyles();
  return <div className={styles.invertedWrapper}>
      <Field validationMessage="Wave animation" validationState="none">
        <Skeleton {...props} aria-label="Loading Content">
          <SkeletonItem />
        </Skeleton>
      </Field>
      <Field validationMessage="Pulse animation" validationState="none">
        <Skeleton {...props} animation="pulse" aria-label="Loading Content">
          <SkeletonItem />
        </Skeleton>
      </Field>
    </div>;
};

export default Animation;
