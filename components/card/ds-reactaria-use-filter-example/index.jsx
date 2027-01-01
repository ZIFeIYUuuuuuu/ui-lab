"use client";
import React from "react";
import { useFilter } from "react-aria/useFilter";
function Example() {
  const composers = [
    "Wolfgang Amadeus Mozart",
    "Johann Sebastian Bach",
    "Ludwig van Beethoven",
    "Claude Debussy",
    "George Frideric Handel",
    "Fr\xE9d\xE9ric Chopin",
    "Johannes Brahms",
    "Pyotr Ilyich Tchaikovsky",
    "Anton\xEDn Dvo\u0159\xE1k",
    "Felix Mendelssohn",
    "B\xE9la Bart\xF3k",
    "Niccol\xF2 Paganini"
  ];
  let { contains } = useFilter({
    sensitivity: "base"
  });
  let [value, setValue] = React.useState("");
  let matchedComposers = composers.filter((composer) => contains(composer, value));
  return <>
      <label htmlFor="search-input">Filter: </label>
      <input type="search" id="search-input" value={value} onChange={(e) => setValue(e.target.value)} />
      <ul style={{ height: 300 }}>
        {matchedComposers.map((composer, i) => <li key={i}>{composer}</li>)}
      </ul>
    </>;
}

export default Example;
