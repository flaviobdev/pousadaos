import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/app/login"];

export function proxy(request: NextRequest) {
  const token = request.cookies.get("pousadaos_token")?.value;
  const { pathname } = request.nextUrl;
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

// O sistema logado inteiro vive sob /app — a raiz "/" fica de fora (landing pública, sem guarda de
// autenticação) e qualquer rota nova criada sob /app já fica protegida automaticamente.
export const config = {
  matcher: ["/app/:path*"],
};
