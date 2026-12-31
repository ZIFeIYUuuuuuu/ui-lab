import * as React from "react";
import { tinycolor } from "@ctrl/tinycolor";
import { ColorSlider } from "@fluentui/react-color-picker";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  example: {
    width: "300px",
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  previewColor: {
    width: "50px",
    height: "50px",
    borderRadius: "4px",
    border: "1px solid #ccc"
  }
});
const DEFAULT_COLOR_HSV = tinycolor("#2be700").toHsv();
export const ColorSliderChannels = () => {
  const styles = useStyles();
  const [color, setColor] = React.useState(DEFAULT_COLOR_HSV);
  const onSliderChange = (_, data) => {
    setColor({ ...data.color, a: data.color.a ?? 1 });
  };
  const resetSlider = () => setColor(DEFAULT_COLOR_HSV);
  return <div className={styles.example}>
      <h4>Hue</h4>
      <ColorSlider color={color} onChange={onSliderChange} />
      <h4>Saturation</h4>
      <ColorSlider color={color} channel="saturation" onChange={onSliderChange} />
      <h4>Value (Brightness)</h4>
      <ColorSlider color={color} channel="value" onChange={onSliderChange} />
      <div className={styles.previewColor} style={{ backgroundColor: tinycolor(color).toHexString() }} />
      <Button onClick={resetSlider}>Reset</Button>
    </div>;
};

export default ColorSliderChannels;
