import {
  Codepen,
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Twitch,
  Twitter,
  Youtube,
} from "./story-icons.js";
import FlowerMenu from "./flower-menu";

const meta = {
  title: "Navigation/Flower Menu",
  component: FlowerMenu,
  argTypes: {},
};




const Primary = {
  args: {
    menuItems: [
      { icon: Github, href: "https://github.com/", label: "GitHub" },
      { icon: Twitter, href: "https://twitter.com/", label: "Twitter" },
      { icon: Instagram, href: "https://instagram.com/", label: "Instagram" },
      { icon: Linkedin, href: "https://www.linkedin.com/", label: "LinkedIn" },
      { icon: Youtube, href: "https://www.youtube.com/", label: "YouTube" },
      { icon: Twitch, href: "https://www.twitch.tv/", label: "Twitch" },
      { icon: Facebook, href: "https://www.facebook.com/", label: "Facebook" },
      { icon: Codepen, href: "https://www.codepen.io/", label: "Codepen" },
    ],
    animationDuration: 220,
    togglerSize: 48,
    triggerLabel: "Social links",
  },
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
