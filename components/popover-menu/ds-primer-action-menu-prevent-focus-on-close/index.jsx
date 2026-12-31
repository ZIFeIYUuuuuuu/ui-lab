import React from "react";
import { flushSync } from "react-dom";
import { FormControl, TextInput, ActionMenu, ActionList } from "@primer/react";

const Example = function PreventFocusOnCloseExample() {
    const [open, setOpen] = React.useState(false);
    const [preview2, setPreview] = React.useState(false);
    const editorRef = React.useRef(null);
    const selectionRef = React.useRef({ start: 0, end: 0 });
    const onOpenChange = (nextOpen) => {
      const editor = editorRef.current;
      if (nextOpen) {
        selectionRef.current = { start: editor?.selectionStart ?? 0, end: editor?.selectionEnd ?? 0 };
        setOpen(true);
      } else {
        flushSync(() => setOpen(false));
        editor?.focus();
        editor?.setSelectionRange(selectionRef.current.start, selectionRef.current.end);
      }
    };
    return <>
        <FormControl>
          <FormControl.Label>Document</FormControl.Label>
          <TextInput ref={editorRef} defaultValue="Edit this document, then change the link presentation." />
        </FormControl>
        <ActionMenu open={open} onOpenChange={onOpenChange}>
          <ActionMenu.Button key={preview2 ? "preview" : "link"}>
            {preview2 ? "Preview actions" : "Link actions"}
          </ActionMenu.Button>
          <ActionMenu.Overlay preventFocusOnClose>
            <ActionList>
              <ActionList.Item onSelect={() => setPreview(true)}>Convert to preview</ActionList.Item>
              <ActionList.Item onSelect={() => setPreview(false)}>Convert to link</ActionList.Item>
            </ActionList>
          </ActionMenu.Overlay>
        </ActionMenu>
      </>;
  };
export default Example;
