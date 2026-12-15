import { ArrowRight } from "./story-icons.js";
import SiblingFocusNav from "./sibling-focus-nav";
import { cn } from "../../_shared/cn.js";

const FOOTER_LINKS = ["Docs", "Changelog", "GitHub", "Terms", "Privacy"] as const;

/** Warm editorial palette for the blur demo. */
const BLUR_DEMO = {
  teaGreen: "#ccd5ae",
  beige: "#e9edc9",
  cornsilk: "#fefae0",
  papayaWhip: "#faedcd",
  lightBronze: "#d4a373",
  /** Darkened bronze for readable type on cornsilk. */
  link: "#6b4a28",
} as const;

const footerLinkClassName = cn(
  "gap-1.5 text-sm font-medium text-white/92",
  "focus-visible:ring-white/70 focus-visible:ring-offset-0 lg:min-h-0",
);

function FooterGradientFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="full-content flex w-full min-w-[min(100%,36rem)] items-end bg-[linear-gradient(180deg,oklch(0.11_0.038_258),oklch(0.52_0.16_264))] px-8 py-12 sm:px-10"
      style={{ minHeight: "min(42vh, 20rem)" }}
    >
      <div className="w-full max-w-3xl">{children}</div>
    </div>
  );
}

const meta = {
  title: "Navigation/Sibling Focus Nav",
  component: SiblingFocusNav,
};




/** Footer row — opacity mode on a dark gradient. */
const Primary = {
  render: () => (
    <FooterGradientFrame>
      <SiblingFocusNav aria-label="Footer links" className="flex-wrap gap-y-5">
        {FOOTER_LINKS.map((label) => (
          <SiblingFocusNav.Link key={label} href="#" className={footerLinkClassName}>
            <ArrowRight
              aria-hidden
              weight="light"
              className="relative top-px size-[1em] shrink-0 text-white/55"
            />
            <span className="leading-none">{label}</span>
          </SiblingFocusNav.Link>
        ))}
      </SiblingFocusNav>
    </FooterGradientFrame>
  ),
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
