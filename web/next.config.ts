import type { NextConfig } from "next";
import { SHORT_LINKS } from "./lib/hits";

const nextConfig: NextConfig = {
  // Links for social profiles, so we see which platform people come from.
  async redirects() {
    return [
      ...Object.entries(SHORT_LINKS).map(([short, from]) => ({
        source: `/${short}`,
        destination: `/?from=${from}`,
        permanent: false,
      })),
      // Glossary moved to /{lang}/glossary (lib/locales.ts) on 2026-12-06.
      ...[["/es/glosario", "/es/glossary"], ["/pt/glossario", "/pt/glossary"]].flatMap(([from, to]) => [
        { source: from, destination: to, permanent: true },
        { source: `${from}/:slug`, destination: `${to}/:slug`, permanent: true },
      ]),
    ];
  },
};

export default nextConfig;
