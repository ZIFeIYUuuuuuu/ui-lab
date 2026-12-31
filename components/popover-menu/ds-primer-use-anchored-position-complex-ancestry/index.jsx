import React from "react";
import { useAnchoredPosition, Button } from "@primer/react";
import classes from "./AnchoredPosition.stories.module.css";

const Float = ({ children, top, left, width, height, sx, style, ...props }) => <div
  className={classes.Float}
  style={{
    ...style,
    "--top": top !== void 0 ? `${top}px` : void 0,
    "--left": left !== void 0 ? `${left}px` : void 0,
    "--width": width !== void 0 ? `${width}px` : void 0,
    "--height": height !== void 0 ? `${height}px` : void 0,
    top: top !== void 0 ? `${top}px` : void 0,
    left: left !== void 0 ? `${left}px` : void 0,
    width: width !== void 0 ? `${width}px` : void 0,
    height: height !== void 0 ? `${height}px` : void 0,
    visibility: sx?.visibility
  }}
  {...props}
>
    {children}
  </div>;

const Example = () => {
  const [recalculateSignal, setRecalculateSignal] = React.useState(0);
  const { floatingElementRef, anchorElementRef, position } = useAnchoredPosition(
    {
      side: "outside-bottom",
      align: "start"
    },
    [recalculateSignal]
  );
  const onRecalculateClick = React.useCallback(() => {
    setRecalculateSignal(recalculateSignal + 1);
  }, [recalculateSignal]);
  return <>
      {
    /* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */
  }
      <div className={classes.ClippingContainer} tabIndex={0}>
        Clipping container - this element has <code>overflow</code> set to something other than <code>visible</code>
        <div className={classes.RelativeParent}>
          Relatively positioned parent, but fluid height, so not the clipping parent.
          <div className={classes.StaticContainer}>
            Floating element container. Position=static and overflow=hidden to show that overflow-hidden on a
            statically-positioned element will not have any effect.
            <Float
    top={position?.top ?? 0}
    left={position?.left ?? 0}
    width={150}
    height={220}
    ref={floatingElementRef}
  >
              Floating element
            </Float>
          </div>
        </div>
        <div className={classes.TallContainer}>
          Anchor element container. This element is really tall to demonstrate behavior within a scrollable clipping
          container.
          <div className={classes.AnchorElement} ref={anchorElementRef}>
            Anchor Element
          </div>
        </div>
      </div>
      <Button onClick={onRecalculateClick}>Click to recalculate floating position</Button>
    </>;
};
export default Example;
