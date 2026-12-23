import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing, type Locale } from "@/i18n/routing";
import { SITO_PAGINE } from "@/lib/sito-pagine";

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
  // Il sito nuovo (Dre 21/12/2026): una pagina per indirizzo, /impianti e /en/impianti.
  // Le pagine sono generate da scripts/sito-web.py in public/sito-pagine.
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  const pagina = SITO_PAGINE[path];
  if (pagina) {
    return NextResponse.rewrite(new URL(`/sito-pagine/${pagina}`, request.url));
  }
  // Le pagine del sito di prima che il sito nuovo sostituisce.
  const vecchie: Record<string, string> = {
    "/servizi": "/",
    "/chi-siamo": "/",
    "/contatti": "/#contatti",
    "/en/servizi": "/en",
    "/en/chi-siamo": "/en",
    "/en/contatti": "/en#contatti",
    // 23/12: niente nuovi member e niente casi di marketing (Dre)
    "/lavora-con-noi": "/",
    "/en/lavora-con-noi": "/en",
    "/casi-studio": "/tour-operator",
    "/casi-studio/dan-ink": "/",
    "/casi-studio/onlysolutions": "/",
    "/casi-studio/tour-operator": "/tour-operator",
    "/en/casi-studio": "/en/tour-operator",
    "/en/casi-studio/dan-ink": "/en",
    "/en/casi-studio/onlysolutions": "/en",
    "/en/casi-studio/tour-operator": "/en/tour-operator",
  };
  if (vecchie[path]) {
    return NextResponse.redirect(new URL(vecchie[path], request.url), 308);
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
