import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      // the team Desk (LinkedIn Desk and the rest) lives on the domain but stays out of search engines
      // sito nuovo (scripts/sito-web.py): i file in /sito hanno l'impronta nel nome, non cambiano mai
      {
        source: "/sito/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      ...["/desk", "/desk/:path*", "/clara/:path*"].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
    ];
  },
  // The Desk is the same app published on GitHub Pages: served here so the link is studiogalilei.com/desk
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/desk", destination: "https://studiogalilei.github.io/clara/" },
        // indirizzi puliti del Desk (21/12): /desk/lead, /desk/chat... sono la stessa app, che legge l'indirizzo
        {
          source: "/desk/:voce(lead|chat|sa|chiusi|linkedin|post|progetti)",
          destination: "https://studiogalilei.github.io/clara/",
        },
        { source: "/clara/:path*", destination: "https://studiogalilei.github.io/clara/:path*" },
      ],
    };
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/sito.html", destination: "/", permanent: true },
      // the tour operator landing page used to be a standalone HTML file
      ...["/tour-operator-v2.html", "/tour-operator-v2", "/tour-operator.html"].map((source) => ({
        source,
        destination: "/tour-operator",
        permanent: true,
      })),
      // LinkedIn outreach (29/11/2026): the third message links each company to its own
      // "Gestionale Operativo AI" PDF. The function logs the open and serves the file.
      {
        source: "/d/:slug",
        destination: "https://tqssfcuzezlczfceqsmk.supabase.co/functions/v1/apri/:slug",
        permanent: false,
      },
      // Old Private Area bookmarks open the current sign-in page.
      { source: "/platform", destination: "/area-partner", permanent: false },
    ];
  },
};

export default createNextIntlPlugin()(nextConfig);
