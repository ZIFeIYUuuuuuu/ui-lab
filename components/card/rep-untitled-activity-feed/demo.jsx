import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
const photo0 = new URL("./assets/0.jpg", import.meta.url).href;
const photo1 = new URL("./assets/1.jpg", import.meta.url).href;
const photo2 = new URL("./assets/2.jpg", import.meta.url).href;
const photo3 = new URL("./assets/3.jpg", import.meta.url).href;
const people = ["Olivia Rhye", "Jackson Cole", "Mia Chen", "Noah Lane"],
  photos = [photo0, photo1, photo2, photo3];
export default function Demo() {
  const [active, setActive] = useState(0);
  const [open, toggle] = useState(-1);
  return (
    <main className="untitled-activity-feed">
      <header>
        <h2>Team activity</h2>
        <p>Today · Design team</p>
      </header>
      <nav>
        {["All activity", "Comments", "Updates"].map((v, i) => (
          <button
            key={v}
            className={active === i ? "selected" : ""}
            onClick={() => setActive(i)}
          >
            {v}
          </button>
        ))}
      </nav>
      {people.map((v, i) =>
        active && (i % 2) + 1 !== active ? null : (
          <button
            key={v}
            className="item"
            aria-expanded={open === i}
            onClick={() => toggle(open === i ? -1 : i)}
          >
            <img className="avatar" src={photos[i]} alt="" />
            <div className="grow">
              {v}
              <small>
                {
                  [
                    "Commented on Homepage",
                    "Moved Launch to review",
                    "Commented on Icons",
                    "Published UI kit",
                  ][i]
                }{" "}
                · {i * 12 + 3}m
              </small>
              {open === i && (
                <p className="fade">
                  {
                    [
                      "Can we simplify the hero copy?",
                      "Ready for final copy edits.",
                      "Love the lighter stroke.",
                      "Version 2.4 includes 36 new icons.",
                    ][i]
                  }
                </p>
              )}
            </div>
            <ChevronDown />
          </button>
        ),
      )}
    </main>
  );
}
