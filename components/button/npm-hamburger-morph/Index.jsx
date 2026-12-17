import React from "react";
import { Spin, Slant, Sling, Divide, Fade, Spiral } from "hamburger-react";
import "./demo.css";
export default function Demo() {
  return (
    <main>
      {Object.entries({ Spin, Slant, Sling, Divide, Fade, Spiral }).map(
        ([name, Icon]) => (
          <section key={name}>
            <Icon label={name} size={24} rounded />
            <small>{name}</small>
          </section>
        ),
      )}
    </main>
  );
}
