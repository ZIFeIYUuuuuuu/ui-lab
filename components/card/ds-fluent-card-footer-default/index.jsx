import React from "react";
import { makeStyles } from "@griffel/react";
import { Button } from "@fluentui/react-button";
import { ArrowReply16Regular } from "@fluentui/react-icons/svg/arrow-reply";
import { MoreHorizontal20Regular } from "@fluentui/react-icons/svg/more-horizontal";
import { Share16Regular } from "@fluentui/react-icons/svg/share";
import { CardFooter } from "@fluentui/react-card";
const useStyles = makeStyles({
  footer: {
    width: "300px"
  }
});
export const Default = () => {
  const styles = useStyles();
  return <CardFooter
    className={styles.footer}
    action={<Button appearance="transparent" icon={<MoreHorizontal20Regular />} aria-label="More options" />}
  >
      <Button icon={<ArrowReply16Regular />}>Reply</Button>
      <Button icon={<Share16Regular />}>Share</Button>
    </CardFooter>;
};

export default Default;
