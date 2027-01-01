import React from "react";
"use client";
import { FileTrigger } from "react-aria-components/FileTrigger";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { useState } from "react";
function Example(props) {
  let [files, setFiles] = useState([]);
  return <>

      <FileTrigger
    {...props}
    {...{ acceptedFileTypes: ["image/*"] }}
    onSelect={(e) => {
      let files2 = e ? Array.from(e) : [];
      let filenames = files2.map((file) => file.name);
      setFiles(filenames);
    }}
  >
        <Button>Select a file</Button>
      </FileTrigger>

      {files.join(", ")}
    </>;
}

export default Example;
