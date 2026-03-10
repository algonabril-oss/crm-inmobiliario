"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

/* ─── Convertir Lead → Cliente ─── */

export async function convertLeadToClient(leadId: string) {
    // Idempotencia: si ya existe un cliente para este lead, retornarlo
    const existingClient = await prisma.client.findUnique({
        where: { leadId },
    });
    if (existingClient) {
        return { client: existingClient, alreadyConverted: true };
    }

    const lead = await prisma.lead.findFirst({
        where: { id: leadId, deletedAt: null },
    });

    if (!lead) {
        return { error: "Lead no encontrado." };
    }

    if (lead.estado !== "CERRADO") {
        return { error: "Solo se pueden convertir leads en estado 'Cerrado'." };
    }

    // Transacción: crear cliente + actualizar resultado del lead
    const client = await prisma.$transaction(async (tx) => {
        const newClient = await tx.client.create({
            data: {
                leadId: lead.id,
                fullName: lead.fullName,
                phone: lead.phone,
                email: lead.email,
                operacion: lead.operacion,
                zona: lead.zona,
                presupuesto: lead.presupuesto,
                notas: lead.notas,
            },
        });

        await tx.lead.update({
            where: { id: lead.id },
            data: { resultadoCierre: "GANADO" },
        });

        return newClient;
    });

    revalidatePath("/pipeline");
    revalidatePath("/clientes");
    revalidatePath(`/leads/${leadId}`);
    return { client };
}

/* ─── GET Clients ─── */

export async function getClients(params?: {
    search?: string;
    limit?: number;
    offset?: number;
}) {
    const where: Record<string, unknown> = {};

    if (params?.search) {
        const searchTerm = params.search;
        where.OR = [
            { fullName: { contains: searchTerm } },
            { phone: { contains: searchTerm } },
            { email: { contains: searchTerm } },
            { zona: { contains: searchTerm } },
        ];
    }

    const [clients, total] = await Promise.all([
        prisma.client.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: params?.limit ?? 50,
            skip: params?.offset ?? 0,
            include: { lead: { select: { id: true, fullName: true, estado: true } } },
        }),
        prisma.client.count({ where }),
    ]);

    return { clients, total };
}

/* ─── GET Client by ID ─── */

export async function getClientById(id: string) {
    const client = await prisma.client.findUnique({
        where: { id },
        include: { lead: true },
    });

    if (!client) {
        return { error: "Cliente no encontrado." };
    }

    return { client };
}

/* ─── UPDATE Client ─── */

export async function updateClient(
    id: string,
    data: {
        fullName?: string;
        phone?: string;
        email?: string;
        operacion?: string;
        zona?: string;
        presupuesto?: number;
        notas?: string;
    }
) {
    const existing = await prisma.client.findUnique({ where: { id } });
    if (!existing) {
        return { error: "Cliente no encontrado." };
    }

    const client = await prisma.client.update({
        where: { id },
        data: {
            ...(data.fullName !== undefined && { fullName: data.fullName.trim() }),
            ...(data.phone !== undefined && { phone: data.phone.trim() || null }),
            ...(data.email !== undefined && { email: data.email.trim() || null }),
            ...(data.operacion !== undefined && { operacion: data.operacion }),
            ...(data.zona !== undefined && { zona: data.zona.trim() || null }),
            ...(data.presupuesto !== undefined && { presupuesto: data.presupuesto }),
            ...(data.notas !== undefined && { notas: data.notas.trim() || null }),
        },
    });

    revalidatePath("/clientes");
    revalidatePath(`/clientes/${id}`);
    return { client };
}
