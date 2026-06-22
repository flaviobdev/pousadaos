import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/app/login"];
const PAINEL_INTERNO_TOKEN_COOKIE = "pousadaos_painel_interno_token";
const PAINEL_INTERNO_LOGIN_PATH = "/painel-interno/login";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/painel-interno")) {
    return proxyPainelInterno(request);
  }

  const token = request.cookies.get("pousadaos_token")?.value;
  const isPublic = PUBLIC_PATHS.includes(pathname);

  if (!token && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/app/login";
    return NextResponse.redirect(url);
  }

  if (token && isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/app/hoje";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}


function proxyPainelInterno(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginPath = pathname === PAINEL_INTERNO_LOGIN_PATH;
  const token = request.cookies.get(PAINEL_INTERNO_TOKEN_COOKIE)?.value;
  const role = token ? decodeJwtRole(token) : null;
  const autenticado = role === "SUPER_ADMIN";

  if (!autenticado && !isLoginPath) {
    const url = request.nextUrl.clone();
    url.pathname = PAINEL_INTERNO_LOGIN_PATH;
    return NextResponse.redirect(url);
  }

  if (autenticado && isLoginPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/painel-interno/pousadas";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}


function decodeJwtRole(token: string): string | null {
  try {
    const payloadBase64Url = token.split(".")[1];
    if (!payloadBase64Url) return null;
    const payloadJson = atob(payloadBase64Url.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(payloadJson) as { role?: string };
    return payload.role ?? null;
  } catch {
    return null;
  }
}


export const config = {
  matcher: ["/app/:path*", "/painel-interno/:path*"],
};
