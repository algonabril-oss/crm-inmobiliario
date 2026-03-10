import { PrismaClient } from "@prisma/client";
import { mockPrisma } from "./mockDb";

/* Singleton de PrismaClient para evitar múltiples instancias
   durante hot-reload en desarrollo. En producción solo existe una. */
const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined | typeof mockPrisma;
};

// Interceptor para Vercel:
// Si detecta la variable de entorno, devuelve la BD en memoria
export const prisma = process.env.VERCEL === "1"
    ? mockPrisma as unknown as PrismaClient
    : (globalForPrisma.prisma ?? new PrismaClient());

if (process.env.NODE_ENV !== "production" && process.env.VERCEL !== "1") {
    globalForPrisma.prisma = prisma;
}
