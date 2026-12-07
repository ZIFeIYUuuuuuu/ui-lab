import React, { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "./styles.css";

export default function ZoomProof({ avoid = false }) {
  const [open, setOpen] = useState(false),
    [zoom, setZoom] = useState(1),
    [note, setNote] = useState("");
  return (
    <section className="fn-lab">
      <img
        src="/grace-hopper.jpg"
        alt="技术史肖像底片"
        style={{ height: 105, width: 150, objectFit: "cover" }}
      />
      <label>
        校样批注
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <button onClick={() => setOpen(true)}>放大校样</button>
      <Lightbox
        open={open}
        close={() => {
          setOpen(false);
          if (avoid) setNote("");
        }}
        slides={[{ src: "/grace-hopper.jpg", alt: "技术史肖像底片" }]}
        plugins={[Zoom]}
        carousel={{ finite: true }}
        controller={{ closeOnBackdropClick: true }}
        on={{ zoom: ({ zoom }) => setZoom(zoom) }}
      />
      <output>
        已查看放大倍率 {zoom.toFixed(2)} · {note}
      </output>
    </section>
  );
}
