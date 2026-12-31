import { createPresenceComponent, motionTokens } from "@fluentui/react-motion";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { Switch } from "@fluentui/react-switch";
import * as React from "react";
const useClasses = makeStyles({
  container: {
    display: "grid",
    gridTemplate: `"card card" "controls ." / 1fr 1fr`,
    gap: "20px 10px"
  },
  card: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "end",
    gridArea: "card",
    border: `${tokens.strokeWidthThicker} solid ${tokens.colorNeutralForeground3}`,
    borderRadius: tokens.borderRadiusMedium,
    boxShadow: tokens.shadow16,
    padding: "10px",
    paddingTop: "100px"
  },
  controls: {
    display: "flex",
    flexDirection: "column",
    gridArea: "controls",
    border: `${tokens.strokeWidthThicker} solid ${tokens.colorNeutralForeground3}`,
    borderRadius: tokens.borderRadiusMedium,
    boxShadow: tokens.shadow16,
    padding: "10px"
  },
  field: {
    flex: 1
  },
  item: {
    backgroundColor: tokens.colorBrandBackground,
    border: `${tokens.strokeWidthThicker} solid ${tokens.colorTransparentStroke}`,
    borderRadius: "50%",
    width: "100px",
    height: "100px"
  }
});
const Fade = createPresenceComponent({
  enter: {
    keyframes: [{ opacity: 0 }, { opacity: 1 }],
    duration: motionTokens.durationSlow
  },
  exit: {
    keyframes: [{ opacity: 1 }, { opacity: 0 }],
    duration: motionTokens.durationSlow
  }
});
export const CreatePresenceComponentDefault = (props) => {
  const classes = useClasses();
  const [visible, setVisible] = React.useState(false);
  return <div className={classes.container}>
      <div className={classes.card}>
        <Fade visible={visible}>
          <div className={classes.item} />
        </Fade>
      </div>

      <div className={classes.controls}>
        <Field className={classes.field}>
          <Switch label="Visible" checked={visible} onChange={() => setVisible((v) => !v)} />
        </Field>
      </div>
    </div>;
};

export default CreatePresenceComponentDefault;
