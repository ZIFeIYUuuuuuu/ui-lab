import React from "react";
"use client";
import { TooltipTrigger } from "react-aria-components/Tooltip";
import { Tooltip } from "../../_shared/react-aria-starter/Tooltip.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Edit } from "lucide-react";
import { Save } from "lucide-react";
function Example(props) {
  return <div style={{ display: "flex", gap: 8 }}>

      <TooltipTrigger {...props}>

        <Button aria-label="Edit">
          <Edit size={18} />
        </Button>
        <Tooltip>
          Edit
        </Tooltip>
      </TooltipTrigger>
      <TooltipTrigger {...props}>
        <Button aria-label="Save">
          <Save size={18} />
        </Button>
        <Tooltip>
          Save
        </Tooltip>
      </TooltipTrigger>
    </div>;
}

export default Example;
