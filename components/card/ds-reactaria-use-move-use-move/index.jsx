"use client";
import React from "react";
import { useMove } from "react-aria/useMove";
function Example() {
  const CONTAINER_SIZE = 200;
  const BALL_SIZE = 30;
  let [events, setEvents] = React.useState([]);
  let [color, setColor] = React.useState("black");
  let [position, setPosition] = React.useState({
    x: 0,
    y: 0
  });
  let clamp = (pos) => Math.min(Math.max(pos, 0), CONTAINER_SIZE - BALL_SIZE);
  let { moveProps } = useMove({
    onMoveStart(e) {
      setColor("red");
      setEvents((events2) => [`move start with pointerType = ${e.pointerType}`, ...events2]);
    },
    onMove(e) {
      setPosition(({ x, y }) => {
        if (e.pointerType === "keyboard") {
          x = clamp(x);
          y = clamp(y);
        }
        x += e.deltaX;
        y += e.deltaY;
        return { x, y };
      });
      setEvents((events2) => [`move with pointerType = ${e.pointerType}, deltaX = ${e.deltaX}, deltaY = ${e.deltaY}`, ...events2]);
    },
    onMoveEnd(e) {
      setPosition(({ x, y }) => {
        x = clamp(x);
        y = clamp(y);
        return { x, y };
      });
      setColor("black");
      setEvents((events2) => [`move end with pointerType = ${e.pointerType}`, ...events2]);
    }
  });
  return <>
      <div
    style={{
      width: CONTAINER_SIZE,
      height: CONTAINER_SIZE,
      background: "white",
      border: "1px solid black",
      position: "relative",
      touchAction: "none"
    }}
  >
        <div
    {...moveProps}
    tabIndex={0}
    style={{
      width: BALL_SIZE,
      height: BALL_SIZE,
      borderRadius: "100%",
      position: "absolute",
      left: clamp(position.x),
      top: clamp(position.y),
      background: color
    }}
  />
      </div>
      <ul
    style={{
      maxHeight: "200px",
      overflow: "auto"
    }}
  >
        {events.map((e, i) => <li key={i}>{e}</li>)}
      </ul>
    </>;
}

export default Example;
