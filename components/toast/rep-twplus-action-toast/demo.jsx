import React, { useState } from "react";
import {
  X,
  Send,
  Archive,
  Undo2,
  Mail,
  ArrowRight,
  CircleCheck,
} from "lucide-react";
const photo2 = new URL("./assets/2.jpg", import.meta.url).href;
export default function Demo() {
  const [active, setActive] = useState(0);
  const [reply, edit] = useState("");
  return (
    <main className="twplus-action-toast">
      <header className="row wrap">
        <button className="border" onClick={() => setActive(1)}>
          <Mail /> Message
        </button>
        <button className="border" onClick={() => setActive(2)}>
          <Archive /> Archive
        </button>
      </header>
      {active !== 5 && (
        <section key={active} className="fade border">
          <div className="row">
            {active < 2 ? (
              <img className="avatar" src={photo2} alt="" />
            ) : (
              <CircleCheck />
            )}
            <b className="grow">
              {
                [
                  "Mia Chen",
                  "Mia Chen",
                  "Thread archived",
                  "Thread restored",
                  "Local reply saved",
                ][active]
              }
            </b>
            <button aria-label="Dismiss" onClick={() => setActive(5)}>
              <X />
            </button>
          </div>
          {active < 2 && <p>Can you review the new landing page?</p>}
          {active === 0 && (
            <button onClick={() => setActive(1)}>
              Reply <ArrowRight />
            </button>
          )}
          {active === 1 && (
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                if (reply.trim()) setActive(4);
              }}
            >
              <input
                autoFocus
                placeholder="Write a reply…"
                value={reply}
                onChange={(e) => edit(e.target.value)}
              />
              <button className="primary" aria-label="Save reply">
                <Send />
              </button>
            </form>
          )}
          {active === 2 && (
            <button onClick={() => setActive(3)}>
              <Undo2 /> Undo
            </button>
          )}
          {active === 4 && <p>{reply}</p>}
        </section>
      )}
    </main>
  );
}
