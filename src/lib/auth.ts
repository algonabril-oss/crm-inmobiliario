import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || "crm-inmo-secret-key-change-in-production"
);

const COOKIE_NAME = "crm-session";
const TOKEN_EXPIRY = "7d";

/* ─── Generar token JWT ─── */

export async function signToken(userId: string): Promise<string> {
    return new SignJWT({ userId })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(TOKEN_EXPIRY)
        .sign(JWT_SECRET);
}

/* ─── Verificar token JWT ─── */

export async function verifyToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        return payload as { userId: string };
    } catch {
        return null;
    }
}

/* ─── Establecer cookie de sesión ─── */

export async function setSessionCookie(userId: string) {
    const token = await signToken(userId);
    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7 días
        path: "/",
    });
}

/* ─── Eliminar cookie de sesión ─── */

export async function clearSessionCookie() {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
}

/* ─── Obtener sesión actual ─── */

export async function getSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return null;

    const payload = await verifyToken(token);
    if (!payload) return null;

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, email: true, name: true },
    });

    return user;
}

/* ─── Verificar token desde string (para middleware) ─── */

export async function verifySessionToken(token: string) {
    return verifyToken(token);
}
