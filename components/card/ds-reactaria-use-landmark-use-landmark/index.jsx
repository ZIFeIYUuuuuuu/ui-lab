import React from "react";
"use client";
import { useLandmark } from "react-aria/useLandmark";
import { useRef } from "react";
function Navigation(props) {
  let ref = useRef(null);
  let { landmarkProps } = useLandmark({ ...props, role: "navigation" }, ref);
  return <nav ref={ref} {...props} {...landmarkProps}>
      {props.children}
    </nav>;
}
function Region(props) {
  let ref = useRef(null);
  let { landmarkProps } = useLandmark({ ...props, role: "region" }, ref);
  return <article ref={ref} {...props} {...landmarkProps}>
      {props.children}
    </article>;
}
function Search(props) {
  let ref = useRef(null);
  let { landmarkProps } = useLandmark({ ...props, role: "search" }, ref);
  return <form ref={ref} {...props} {...landmarkProps}>
      <h2 id="search-header">Search</h2>
      <input aria-labelledby="search-header" type="search" />
    </form>;
}
export default function Example(){return (<div>
  <Navigation>
    <h2>Navigation</h2>
    <ul>
      <li><a href="#">Link 1</a></li>
      <li><a href="#">Link 2</a></li>
    </ul>
  </Navigation>
  <Search />
  <Region aria-label="Example region">
    <h2>Region</h2>
    <p>Example region with no focusable children.</p>
  </Region>
</div>);}
