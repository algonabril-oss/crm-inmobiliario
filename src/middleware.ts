import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth";

const PUBLIC_PATHS = ["/login", "/api/auth"];

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    /* Rutas públicas: no requieren sesión */
    if (PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
        return NextResponse.next();
    }

    /* Assets estáticos y archivos internos de Next.js */
    if (
        pathname.startsWith("/_next") ||
        pathname.startsWith("/favicon") ||
        pathname.includes(".")
    ) {
        return NextResponse.next();
    }

    /* Verificar token de sesión */
    const token = request.cookies.get("crm-session")?.value;

    if (!token) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    const payload = await verifySessionToken(token);
    if (!payload) {
        /* Token inválido o expirado: limpiar cookie y redirigir */
        const response = NextResponse.redirect(new URL("/login", request.url));
        response.cookies.delete("crm-session");
        return response;
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Aplicar a todas las rutas excepto:
         * - _next/static, _next/image (assets de Next.js)
         * - favicon.ico, sitemap.xml, robots.txt
         */
        "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
    ],
};
