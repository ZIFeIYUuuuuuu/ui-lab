import { Copy, Edit, Share2, Trash } from "lucide-react";
import SpeedDial from "./speed-dial";

const meta = {
  title: "Navigation/Speed Dial",
  component: SpeedDial,
  argTypes: {
    direction: {
      control: { type: "select" },
      options: ["up", "down", "left", "right"],
    },
  },
};




const actionButtons = [
  { icon: <Copy className="size-5" />, label: "Copy", key: "copy", action: () => {} },
  { icon: <Edit className="size-5" />, label: "Edit", key: "edit", action: () => {} },
  { icon: <Share2 className="size-5" />, label: "Share", key: "share", action: () => {} },
  { icon: <Trash className="size-5" />, label: "Delete", key: "delete", action: () => {} },
];

const Primary = {
  args: {
    direction: "right",
    actionButtons,
    triggerLabel: "Document actions",
  },
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
