import React, { useRef } from "react";
import { useFocusTrap, Link, Overlay, Label, Text, TextInput, Button } from "@primer/react";
import classes from "./Overlay.features.stories.module.css";
import { IssueDraftIcon } from "@primer/octicons-react";

const Story = ({ role, open }) => {
    const [overlayOpen, setOverlayOpen] = React.useState(false);
    const linkRef = useRef(null);
    const inputRef = useRef(null);
    const buttonRef = useRef(null);
    const containerRef = useRef(null);
    const [title, setTitle] = React.useState("Implement draft issue editor");
    const [editing, setEditing] = React.useState(false);
    React.useEffect(() => {
      if (editing) inputRef.current?.focus();
    }, [editing]);
    useFocusTrap({ containerRef, disabled: !overlayOpen, initialFocusRef: buttonRef, returnFocusRef: linkRef });
    return <>
        <Link
      href="#"
      muted
      ref={linkRef}
      onClick={(event) => {
        event.preventDefault();
        setOverlayOpen(true);
      }}
      className={classes.IssueLink}
    >
          <IssueDraftIcon /> {title}
        </Link>
        {(overlayOpen || open) && <Overlay
      height="auto"
      width="auto"
      onEscape={() => setOverlayOpen(false)}
      onClickOutside={() => setOverlayOpen(false)}
      returnFocusRef={linkRef}
      top={0}
      left="calc(100vw - 350px)"
      role={role}
      aria-modal={role === "dialog" ? "true" : void 0}
      aria-label={role === "dialog" ? "Draft issue editor" : void 0}
      ref={containerRef}
    >
            <div className={classes.IssueEditorContainer}>
              <div className={classes.IssueHeader}>
                <Label size="large">
                  <IssueDraftIcon /> Draft
                </Label>
                <Text className={classes.MediumText}>opened 2 days ago,</Text>
                <Text className={classes.MediumText}>showing {editing ? "input" : "button"}</Text>
              </div>
              {editing ? <TextInput
      defaultValue={title}
      onBlur={(event) => {
        setEditing(false);
        setTitle(event.target.value);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          setEditing(false);
          setTitle(event.target.value);
        } else if (event.key === "Escape") {
          setEditing(false);
          setTitle(title);
          event.preventDefault();
        }
      }}
      ref={inputRef}
      className={classes.IssueTitleInput}
    /> : <Button
      variant="invisible"
      ref={buttonRef}
      onClick={() => setEditing(true)}
      aria-label="Change issue title"
      style={{
        width: "100%",
        fontSize: "var(--text-title-size-medium)",
        color: "var(--fgColor-default)",
        padding: "8px",
        textAlign: "left",
        borderRadius: "var(--borderRadius-medium)"
      }}
    >
                  {title}
                </Button>}
            </div>
          </Overlay>}
      </>;
  };
export default function Example(){return <Story {...{}}/>;}
