import { Bell, Home, Search, User } from "lucide-react";
import AnimatedDock from "./animated-dock";

const meta = {
  title: "Navigation/Animated Dock",
  component: AnimatedDock,
  argTypes: {
    largeClassName: { control: "text" },
    smallClassName: { control: "text" },
  },
};




// Example contents for AnimatedDock
const dockItems = [
  { title: "Home", icon: <Home />, href: "/" },
  { title: "Search", icon: <Search />, href: "/search" },
  { title: "Notifications", icon: <Bell />, href: "/notifications" },
  { title: "Profile", icon: <User />, href: "/profile" },
];

// Primary story for AnimatedDock (default layout)
const Primary = {
  args: {
    items: dockItems,
    largeClassName: "max-w-lg",
    smallClassName: "w-full",
  },
  render: (args) => (
    <div className="relative flex h-60 w-full items-center justify-center">
      <AnimatedDock {...args} />
    </div>
  ),
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
