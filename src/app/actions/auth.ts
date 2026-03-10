"use server";

import { prisma } from "@/lib/db";
import { compareSync } from "bcryptjs";
import { setSessionCookie, clearSessionCookie, getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

/* ─── Login ─── */

export async function login(formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password) {
        return { error: "Email y contraseña son obligatorios." };
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        return { error: "Credenciales inválidas." };
    }

    const isVercel = process.env.VERCEL === "1";

    // Si estamos en Vercel con el MockDB, aceptamos cualquier contraseña 
    // para demostración o validamos fijo "admin123" por comodidad
    const isMockAuthValid = isVercel && password === "admin123";
    const isRealAuthValid = !isVercel && compareSync(password, user.passwordHash);

    if (!isMockAuthValid && !isRealAuthValid) {
        return { error: "Credenciales inválidas." };
    }

    await setSessionCookie(user.id);
    redirect("/dashboard");
}

/* ─── Logout ─── */

export async function logout() {
    await clearSessionCookie();
    redirect("/login");
}

/* ─── Obtener usuario actual ─── */

export async function getCurrentUser() {
    return getSession();
}
