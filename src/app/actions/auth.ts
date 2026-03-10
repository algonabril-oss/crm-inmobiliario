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

    if (!user || !compareSync(password, user.passwordHash)) {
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
