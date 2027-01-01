import * as React from "react";
import { Card, CardHeader } from "@fluentui/react-card";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { useId } from "@fluentui/react-utilities";
import { Label } from "@fluentui/react-label";
import { Slider } from "@fluentui/react-slider";
import { RadioGroup, Radio } from "@fluentui/react-radio";
import { motionTokens } from "@fluentui/react-motion";
import { Button } from "@fluentui/react-button";
import { Text } from "@fluentui/react-text";
import { Rotate } from "@fluentui/react-motion-components-preview";
const useClasses = makeStyles({
  container: {
    display: "grid",
    gridTemplate: `"controls ." "card card" / 1fr 1fr`,
    gap: `${tokens.spacingVerticalXL} ${tokens.spacingHorizontalMNudge}`
  },
  card: {
    gridArea: "card",
    padding: tokens.spacingHorizontalMNudge
  },
  cardHeaderText: {
    margin: 0
  },
  controls: {
    display: "flex",
    flexDirection: "column",
    gridArea: "controls",
    border: `${tokens.strokeWidthThicker} solid ${tokens.colorNeutralForeground3}`,
    borderRadius: tokens.borderRadiusMedium,
    boxShadow: tokens.shadow16,
    padding: tokens.spacingHorizontalL,
    gap: tokens.spacingVerticalL
  },
  controlSection: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM
  },
  sectionHeader: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2,
    marginBottom: tokens.spacingVerticalXS,
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    paddingBottom: tokens.spacingVerticalXS
  },
  toggleGroup: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: tokens.spacingHorizontalM
  },
  ctaButton: {
    flex: 1
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS
  },
  sliderField: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS
  },
  sliderWrapper: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS
  },
  sliderLabel: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightMedium,
    color: tokens.colorNeutralForeground1
  },
  valueDisplay: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
    fontFamily: tokens.fontFamilyMonospace
  },
  sliderHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  }
});
const LoremIpsum = () => <>
    {"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ".repeat(
  10
)}
  </>;
export const Default = (props) => {
  const classes = useClasses();
  const [visible, setVisible] = React.useState(true);
  const [perspective, setPerspective] = React.useState("1000px");
  const [duration, setDuration] = React.useState(motionTokens.durationUltraSlow);
  const [axis, setAxis] = React.useState("z");
  const [fromAngle, setFromAngle] = React.useState(-90);
  const perspectiveSliderId = useId();
  const durationSliderId = useId();
  const fromAngleSliderId = useId();
  const perspectiveMin = 200;
  const perspectiveMax = 2e3;
  const durationMin = motionTokens.durationUltraFast;
  const durationMax = motionTokens.durationUltraSlow * 2;
  const angleMin = -180;
  const angleMax = 180;
  return <div className={classes.container} style={{ perspective }}>
      <div className={classes.controls}>
        {
    /* Animation Controls Section */
  }
        <div className={classes.controlSection}>
          <div className={classes.toggleGroup}>
            <Button className={classes.ctaButton} appearance="primary" size="large" onClick={() => setVisible((v) => !v)}>
              {visible ? "Hide" : "Show"}
            </Button>
          </div>
        </div>

        {
    /* Rotation Settings Section */
  }
        <div className={classes.controlSection}>
          <Field className={classes.field}>
            <RadioGroup value={axis} onChange={(_, data) => setAxis(data.value)} layout="horizontal">
              <Radio value="x" label="X-axis" />
              <Radio value="y" label="Y-axis" />
              <Radio value="z" label="Z-axis" />
            </RadioGroup>
          </Field>

          <Field className={classes.sliderField}>
            <div className={classes.sliderHeader}>
              <Label htmlFor={fromAngleSliderId} className={classes.sliderLabel}>
                From Angle
              </Label>
              <span className={classes.valueDisplay}>{fromAngle}°</span>
            </div>
            <Slider
    min={angleMin}
    max={angleMax}
    defaultValue={fromAngle}
    id={fromAngleSliderId}
    onChange={(_, data) => {
      setFromAngle(data.value);
    }}
  />
          </Field>
        </div>

        {
    /* Timing & Perspective Section */
  }
        <div className={classes.controlSection}>
          <Field className={classes.sliderField}>
            <div className={classes.sliderHeader}>
              <Label htmlFor={durationSliderId} className={classes.sliderLabel}>
                Duration
              </Label>
              <span className={classes.valueDisplay}>{duration}ms</span>
            </div>
            <Slider
    min={durationMin}
    max={durationMax}
    defaultValue={motionTokens.durationUltraSlow}
    id={durationSliderId}
    onChange={(_, data) => {
      setDuration(data.value);
    }}
  />
          </Field>

          <Field className={classes.sliderField}>
            <div className={classes.sliderHeader}>
              <Label htmlFor={perspectiveSliderId} className={classes.sliderLabel}>
                Perspective
              </Label>
              <span className={classes.valueDisplay}>{perspective}</span>
            </div>
            <Slider
    min={perspectiveMin}
    max={perspectiveMax}
    defaultValue={1e3}
    id={perspectiveSliderId}
    onChange={(_, data) => {
      setPerspective(`${data.value}px`);
    }}
  />
          </Field>
        </div>
      </div>

      <Rotate visible={visible} axis={axis} fromAngle={fromAngle} duration={duration}>
        <Card className={classes.card}>
          <CardHeader
    header={<Text as="h3" className={classes.cardHeaderText} weight="semibold">
                Lorem Ipsum
              </Text>}
  />
          <LoremIpsum />
        </Card>
      </Rotate>
    </div>;
};

export default Default;
