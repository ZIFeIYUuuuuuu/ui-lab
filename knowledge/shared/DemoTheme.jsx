import React from "react";
import { MantineProvider } from "@mantine/core";
import "@mantine/core/styles.css";

export default function DemoTheme({ children }) {
  return (
    <MantineProvider forceColorScheme="light" withGlobalClasses={false}>
      {children}
    </MantineProvider>
  );
}
