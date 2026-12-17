import React from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import photo1 from "./assets/1464822759023-fed622ff2c3b.jpg";
const images = [photo1];
import "./demo.css";
export default function Demo() {
  return (
    <main>
      <TransformWrapper maxScale={6}>
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="frame">
              <TransformComponent
                wrapperStyle={{ width: "100%", height: "100%" }}
                contentStyle={{ width: "100%", height: "100%" }}
              >
                <img src={images[0]} alt="Mountain summit" />
              </TransformComponent>
            </div>
            <nav>
              <button onClick={() => zoomOut()}>−</button>
              <button onClick={() => resetTransform()}>Reset</button>
              <button onClick={() => zoomIn()}>+</button>
            </nav>
          </>
        )}
      </TransformWrapper>
    </main>
  );
}
