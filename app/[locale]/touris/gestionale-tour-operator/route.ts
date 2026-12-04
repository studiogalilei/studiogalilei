import { readFile } from "node:fs/promises";
import path from "node:path";

/*
 * Meta campaign landing page, served exactly as Carlo writes it (one HTML file with its own
 * styles, scripts and Google Tag Manager GTM-KC27Q2DN). To publish a new version:
 *   python3 scripts/touris-landing.py <file.html>
 * which moves the embedded images and video to public/images/touris and writes the page to
 * content/touris-gestionale-tour-operator.html.
 */

// Italian only.
export function generateStaticParams() {
  return [{ locale: "it" }];
}

// Read once at build time and cached: the page is static.
async function landing() {
  "use cache";
  return readFile(path.join(process.cwd(), "content/touris-gestionale-tour-operator.html"), "utf8");
}

export async function GET() {
  return new Response(await landing(), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
