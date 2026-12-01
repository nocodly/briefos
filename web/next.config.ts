import type { NextConfig } from "next";
import { SHORT_LINKS } from "./lib/hits";

const nextConfig: NextConfig = {
  // Links for social profiles, so we see which platform people come from.
  async redirects() {
    return Object.entries(SHORT_LINKS).map(([short, from]) => ({
      source: `/${short}`,
      destination: `/?from=${from}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
