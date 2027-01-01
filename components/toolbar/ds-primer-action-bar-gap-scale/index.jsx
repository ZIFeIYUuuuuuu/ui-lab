import { Text, ActionBar } from "@primer/react";
import { BoldIcon, ItalicIcon, CodeIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    <div>
      <Text as="p" style={{ marginBottom: 4 }}>
        gap=&quot;none&quot;
      </Text>
      <ActionBar aria-label="Formatting tools, gap none" gap="none">
        <ActionBar.IconButton icon={<BoldIcon />} aria-label="Bold" />
        <ActionBar.IconButton icon={<ItalicIcon />} aria-label="Italic" />
        <ActionBar.IconButton icon={<CodeIcon />} aria-label="Code" />
      </ActionBar>
    </div>
    <div>
      <Text as="p" style={{ marginBottom: 4 }}>
        gap=&quot;condensed&quot; (default)
      </Text>
      <ActionBar aria-label="Formatting tools, gap condensed" gap="condensed">
        <ActionBar.IconButton icon={<BoldIcon />} aria-label="Bold" />
        <ActionBar.IconButton icon={<ItalicIcon />} aria-label="Italic" />
        <ActionBar.IconButton icon={<CodeIcon />} aria-label="Code" />
      </ActionBar>
    </div>
  </div>;
export default Example;
