import React from "react";
"use client";
import { SheetTrigger } from "react-aria-components/Sheet";
import { Sheet, Heading } from "../../_shared/react-aria-starter/Sheet.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Home, Compass, Library, Settings, LogOut } from "lucide-react";
function Example() {
  let items = [
    { label: "Home", icon: <Home size={20} /> },
    { label: "Explore", icon: <Compass size={20} /> },
    { label: "Library", icon: <Library size={20} /> },
    { label: "Settings", icon: <Settings size={20} /> }
  ];
  return <SheetTrigger>
      <Button variant="secondary">Open menu</Button>

      <Sheet position="start">

        <div style={{ display: "flex", flexDirection: "column", height: "100%", alignItems: "start" }}>
          <Heading slot="title" style={{ padding: "0 var(--spacing-3)", marginBottom: 16 }}>Acme Music</Heading>
          <nav style={{ display: "flex", flexDirection: "column", gap: 4, flexGrow: 1, width: "100%" }}>
            {items.map((item) => <Button key={item.label} slot="close" variant="quiet" style={{ justifyContent: "start", gap: 12 }}>
                {item.icon}
                <span>{item.label}</span>
              </Button>)}
          </nav>
          <Button slot="close" variant="secondary" style={{ gap: 12, marginTop: "auto" }}>
            <LogOut size={20} />
            <span>Sign out</span>
          </Button>
        </div>
      </Sheet>
    </SheetTrigger>;
}

export default Example;
