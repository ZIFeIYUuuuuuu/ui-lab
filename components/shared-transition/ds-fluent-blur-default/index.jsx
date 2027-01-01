import * as React from "react";
import { Card, CardHeader } from "@fluentui/react-card";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { Switch } from "@fluentui/react-switch";
import { Text } from "@fluentui/react-text";
import { Blur } from "@fluentui/react-motion-components-preview";
const useClasses = makeStyles({
  container: {
    display: "grid",
    gridTemplate: `"controls ." "card card" / 1fr 1fr`,
    gap: `${tokens.spacingVerticalXL} ${tokens.spacingHorizontalMNudge}`
  },
  card: {
    gridArea: "card",
    padding: tokens.spacingVerticalXL,
    maxHeight: "300px",
    overflow: "hidden"
  },
  controls: {
    display: "flex",
    flexDirection: "column",
    gridArea: "controls",
    border: `${tokens.strokeWidthThicker} solid ${tokens.colorNeutralForeground3}`,
    borderRadius: tokens.borderRadiusMedium,
    boxShadow: tokens.shadow16,
    padding: tokens.spacingVerticalMNudge
  },
  field: {
    flex: 1
  },
  cardHeaderText: {
    margin: 0
  }
});
const LoremIpsum = () => <>
    {"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ".repeat(
  10
)}
  </>;
export const Default = () => {
  const classes = useClasses();
  const [visible, setVisible] = React.useState(true);
  return <div className={classes.container}>
      <div className={classes.controls}>
        <Field className={classes.field}>
          <Switch label="Visible" checked={visible} onChange={() => setVisible((v) => !v)} />
        </Field>
      </div>

      <Blur visible={visible}>
        <Card className={classes.card}>
          <CardHeader
    header={<Text as="h3" className={classes.cardHeaderText} weight="semibold">
                Lorem Ipsum
              </Text>}
  />
          <LoremIpsum />
        </Card>
      </Blur>
    </div>;
};

export default Default;
