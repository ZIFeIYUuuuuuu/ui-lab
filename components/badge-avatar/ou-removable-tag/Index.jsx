import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import Component from "./comp-425.tsx";
import "./theme.css";

globalThis.React = React;
mountReactDemo(Component);
