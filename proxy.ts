import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing, type Locale } from "@/i18n/routing";

const i18n = createMiddleware(routing);

const isLocale = (value: string | null | undefined): value is Locale =>
  (routing.locales as readonly string[]).includes(value ?? "");

export default function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();

  const lang = url.searchParams.get("lang");
  const { name, maxAge } = routing.localeCookie as {
    name: string;
    maxAge: number;
  };
  if (url.pathname === "/area-partner") {
    const saved = request.cookies.get(name)?.value;
    const locale = isLocale(lang) ? lang : isLocale(saved) ? saved : routing.defaultLocale;
    const signIn = new URL("https://platform.studiogalilei.com/sign-in");
    signIn.searchParams.set("lang", locale);
    return NextResponse.redirect(signIn);
  }
  // La home è il sito nuovo (Dre 14/12/2026): un file unico in public/sito.html, italiano e inglese al suo interno.
  if (url.pathname === "/" && !lang) {
    return NextResponse.rewrite(new URL("/sito.html", request.url));
  }
  // ?lang=it|en forces the language: remember it and drop it from the address.
  if (isLocale(lang)) {
    url.searchParams.delete("lang");
    const response = NextResponse.redirect(url);
    response.cookies.set(name, lang, { maxAge, path: "/", sameSite: "lax" });
    return response;
  }

  // Locales are internal route segments only: /en/servizi -> /servizi.
  const [, first, ...rest] = url.pathname.split("/");
  if (isLocale(first)) {
    url.pathname = `/${rest.join("/")}`;
    return NextResponse.redirect(url, 308);
  }

  return i18n(request);
}

export const config = {
  // everything except API routes, Next internals, files with an extension and the team Desk (/desk, /clara)
  matcher: "/((?!api|_next|_vercel|desk|clara|.*\\..*).*)",
};
