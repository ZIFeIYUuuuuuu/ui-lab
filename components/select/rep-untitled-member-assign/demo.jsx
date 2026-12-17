import React, { useState } from "react";
import { Check, Search } from "lucide-react";
const photo0 = new URL("./assets/0.jpg", import.meta.url).href;
const photo1 = new URL("./assets/1.jpg", import.meta.url).href;
const photo2 = new URL("./assets/2.jpg", import.meta.url).href;
const photo3 = new URL("./assets/3.jpg", import.meta.url).href;
const people = ["Olivia Rhye", "Jackson Cole", "Mia Chen", "Noah Lane"],
  photos = [photo0, photo1, photo2, photo3];
export default function Demo() {
  const [active, setActive] = useState(0);
  const [q, search] = useState(""),
    [chosen, select] = useState([0]),
    matches = people
      .map((_, i) => i)
      .filter((i) => people[i].toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="untitled-member-assign">
      <header className="spread">
        <h2>Assign members</h2>
        <span className="chip">{chosen.length} selected</span>
      </header>
      <label className="border row">
        <Search />
        <input
          placeholder="Search by name"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {matches.map((i) => (
        <button
          key={i}
          aria-pressed={chosen.includes(i)}
          className="item"
          onClick={() =>
            select(
              chosen.includes(i)
                ? chosen.filter((j) => j !== i)
                : [...chosen, i],
            )
          }
        >
          <img className="avatar" src={photos[i]} alt="" />
          <div className="grow">
            {people[i]}
            <small>
              {["Product designer", "Engineering", "Marketing", "Research"][i]}
            </small>
          </div>
          <i>{chosen.includes(i) && <Check />}</i>
        </button>
      ))}
      {!matches.length && <p>No members found</p>}
      <footer className="row">
        {chosen.map((i) => (
          <img
            className="avatar fade"
            key={i}
            alt={people[i]}
            src={photos[i]}
          />
        ))}
        <button onClick={() => select([])}>Clear</button>
      </footer>
    </main>
  );
}
