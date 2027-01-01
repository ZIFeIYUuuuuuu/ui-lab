import React from "react";
"use client";
import { Token, TokenField } from "../../_shared/react-aria-starter/TokenField.jsx";
import { TokenFieldValue } from "react-stately/useTokenFieldState";
import { useState } from "react";
function Example() {
  let [value, setValue] = useState(
    new TokenFieldValue([
      { type: "text", text: "Hello " },
      { type: "token", text: "@username" },
      { type: "text", text: "!" }
    ])
  );
  return <>

      <TokenField value={value} onChange={setValue} label="Message">
        {(segment) => <Token>{segment.text}</Token>}
      </TokenField>

      <p>Value: {value.toString()}</p>
    </>;
}

export default Example;
