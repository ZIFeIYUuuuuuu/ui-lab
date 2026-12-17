import React, { useState } from "react";
import { Layers, Search } from "lucide-react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const [q, search] = useState(""),
    [checked, select] = useState([]),
    [paused, update] = useState([1, 4]),
    clients = [
      "Layers",
      "Quotient",
      "Sisyphus",
      "Circooles",
      "Catalog",
      "Capsule",
    ],
    visible = clients
      .map((_, i) => i)
      .filter(
        (i) =>
          clients[i].toLowerCase().includes(q.toLowerCase()) &&
          (!active || active === 1 + Number(paused.includes(i))),
      );
  return (
    <main className="untitled-filter-table">
      <header className="spread wrap">
        <h2>
          Customers <span className="chip">{visible.length}</span>
        </h2>
        <input
          placeholder="Search customers…"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </header>
      <nav>
        {["All", "Active", "Paused"].map((v, i) => (
          <button
            key={v}
            className={active === i ? "selected" : ""}
            onClick={() => setActive(i)}
          >
            {v}
          </button>
        ))}
      </nav>
      {checked.length > 0 && (
        <section className="spread selected">
          <b>{checked.length} selected</b>
          <button
            onClick={() => {
              update([...new Set([...paused, ...checked])]);
              select([]);
            }}
          >
            Pause
          </button>
          <button
            onClick={() => {
              update(paused.filter((i) => !checked.includes(i)));
              select([]);
            }}
          >
            Resume
          </button>
        </section>
      )}
      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th>Status</th>
            <th>Plan</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((i) => (
            <tr key={i}>
              <td>
                <label className="row">
                  <input
                    type="checkbox"
                    checked={checked.includes(i)}
                    onChange={(e) =>
                      select(
                        e.target.checked
                          ? [...checked, i]
                          : checked.filter((x) => x !== i),
                      )
                    }
                  />
                  {clients[i]}
                </label>
              </td>
              <td>
                <span
                  className={"chip " + (paused.includes(i) ? "paused" : "")}
                >
                  {paused.includes(i) ? "Paused" : "Active"}
                </span>
              </td>
              <td>{["Business", "Starter", "Pro"][i % 3]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!visible.length && <p>No customers found</p>}
    </main>
  );
}
