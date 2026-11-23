import type { NextConfig } from "next";

const config: NextConfig = {
  async redirects() {
    return [{ source: "/component-libraries", destination: "/libraries", permanent: true }];
  },
  devIndicators: false,
  transpilePackages: ["@ui-lab/ui", "@ui-lab/contracts", "@ui-lab/component-registry"],
};

export default config;
