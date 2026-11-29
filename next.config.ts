import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      // the team Desk (LinkedIn Desk and the rest) lives on the domain but stays out of search engines
      ...["/desk", "/clara/:path*"].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
      {
        source: "/area-partner",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; frame-src https://workspace.studiogalilei.com",
          },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
  // The Desk is the same app published on GitHub Pages: served here so the link is studiogalilei.com/desk
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/desk", destination: "https://studiogalilei.github.io/clara/" },
        { source: "/clara/:path*", destination: "https://studiogalilei.github.io/clara/:path*" },
      ],
    };
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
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
      // Marketing is no longer offered (25/11/2026): its pages lead to what replaced them.
      // Temporary on purpose, the pages are still in the repo.
      { source: "/servizi/marketing", destination: "/servizi", permanent: false },
      { source: "/en/servizi/marketing", destination: "/en/servizi", permanent: false },
      ...["/casi-studio/dan-ink", "/casi-studio/onlysolutions"].flatMap((source) => [
        { source, destination: "/casi-studio", permanent: false },
        { source: `/en${source}`, destination: "/en/casi-studio", permanent: false },
      ]),
      // Old Private Area bookmarks open the current sign-in page.
      { source: "/platform", destination: "/area-partner", permanent: false },
    ];
  },
};

export default createNextIntlPlugin()(nextConfig);
