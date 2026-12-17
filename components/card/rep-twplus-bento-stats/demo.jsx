import React, { useState } from "react";
const photo7 = new URL("./assets/7.jpg", import.meta.url).href;
export default function Demo() {
  const [active, setActive] = useState(0);
  return (
    <main className="twplus-bento-stats">
      <header className="spread wrap">
        <h2>Studio overview</h2>
        <div>
          {["Last week", "This week"].map((t, i) => (
            <button
              key={t}
              className={active === i ? "primary" : ""}
              onClick={() => setActive(i)}
            >
              {t}
            </button>
          ))}
        </div>
      </header>
      <section>
        {["Gross sales", "Bookings", "Occupancy", "Cancellations"].map(
          (t, i) => (
            <article key={t}>
              {i === 2 && <img src={photo7} alt="Office" />}
              <p>{t}</p>
              <h1 key={active} className="fade">
                {
                  (active
                    ? ["$32,840", "248", "89%", "12"]
                    : ["$29,450", "231", "84%", "15"])[i]
                }
              </h1>
              <span className={"chip " + (i === 3 ? "neg" : "")}>
                {
                  (active
                    ? ["↑ 11.5%", "↑ 7.4%", "↑ 5 pts", "↓ 20%"]
                    : ["↑ 8.7%", "↑ 6.2%", "↑ 2 pts", "↓ 4%"])[i]
                }
              </span>
            </article>
          ),
        )}
      </section>
    </main>
  );
}
