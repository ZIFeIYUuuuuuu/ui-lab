import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  transpilePackages: ["@ui-lab/ui", "@ui-lab/contracts"],
};

export default config;
