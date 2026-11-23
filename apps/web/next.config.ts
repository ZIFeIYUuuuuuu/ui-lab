import type { NextConfig } from "next";

const config: NextConfig = {
  async headers() {
    return [{
      source: "/component-preview/frame/:path*",
      headers: [{ key: "Content-Security-Policy", value: "connect-src 'none'; form-action 'none'; object-src 'none'; frame-src 'none'; base-uri 'none';" }],
    }];
  },
  async redirects() {
    return [{ source: "/component-libraries", destination: "/libraries", permanent: true }];
  },
  devIndicators: false,
  transpilePackages: ["@ui-lab/ui", "@ui-lab/contracts", "@ui-lab/component-registry"],
};

export default config;
