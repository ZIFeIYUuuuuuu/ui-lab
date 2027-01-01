import * as React from "react";
import { tinycolor } from "@ctrl/tinycolor";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
import { AlphaSlider } from "@fluentui/react-color-picker";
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
    border: "1px solid #ccc",
    "@media (forced-colors: active)": {
      forcedColorAdjust: "none"
    }
  }
});
const COLOR = { h: 96, s: 1, v: 0.9, a: 1 };
export const AlphaSliderDefault = (props) => {
  const styles = useStyles();
  const [color, setColor] = React.useState(COLOR);
  const [transparancyColor, setTransparancyColor] = React.useState(COLOR);
  const [value, setValue] = React.useState(COLOR.a * 100);
  const onSliderChange = (_, data) => {
    const alpha = data.color.a ?? 1;
    setColor({ ...data.color, a: alpha });
    setValue(alpha * 100);
  };
  const onTransparancySliderChange = (_, data) => setTransparancyColor({ ...data.color, a: data.color.a ?? 1 });
  const resetSlider = () => setColor(COLOR);
  const resetTransparencySlider = () => setTransparancyColor(COLOR);
  return <div className={styles.example}>
      <AlphaSlider color={color} onChange={onSliderChange} aria-valuetext={`${value}%`} aria-label="Alpha" {...props} />
      <AlphaSlider
    color={color}
    onChange={onSliderChange}
    aria-valuetext={`${value}%`}
    aria-label="Vertical alpha"
    vertical
    {...props}
  />
      <div className={styles.previewColor} style={{ backgroundColor: tinycolor(color).toRgbString() }} />
      <Button onClick={resetSlider}>Reset</Button>
      <h3>Transparency</h3>
      <AlphaSlider
    color={transparancyColor}
    onChange={onTransparancySliderChange}
    aria-valuetext={`${value}%`}
    aria-label="Alpha"
    transparency
    {...props}
  />
      <AlphaSlider
    color={transparancyColor}
    onChange={onTransparancySliderChange}
    aria-valuetext={`${value}%`}
    aria-label="Vertical alpha"
    transparency
    vertical
    {...props}
  />
      <div className={styles.previewColor} style={{ backgroundColor: tinycolor(transparancyColor).toRgbString() }} />
      <Button onClick={resetTransparencySlider}>Reset</Button>
    </div>;
};

export default AlphaSliderDefault;
