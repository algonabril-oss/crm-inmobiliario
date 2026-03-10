"use server";

import { prisma } from "@/lib/db";
import type { LeadFilters, PaginationParams, EstadoLead } from "@/lib/types";
import { ESTADO_LEAD, ORIGEN, OPERACION } from "@/lib/types";
import { revalidatePath } from "next/cache";

/* ─── Validación ─── */

function isValidEnum<T extends readonly string[]>(value: string, values: T): value is T[number] {
    return (values as readonly string[]).includes(value);
}

function validateLeadData(data: Record<string, unknown>) {
    const errors: string[] = [];

    if (!data.fullName || typeof data.fullName !== "string" || data.fullName.trim().length === 0) {
        errors.push("El nombre es obligatorio.");
    }

    if (data.email && typeof data.email === "string") {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            errors.push("El formato del email no es válido.");
        }
    }

    if (data.presupuesto !== undefined && data.presupuesto !== null) {
        const budget = Number(data.presupuesto);
        if (isNaN(budget) || budget < 0) {
            errors.push("El presupuesto debe ser un número no negativo.");
        }
    }

    if (data.origen && !isValidEnum(data.origen as string, ORIGEN)) {
        errors.push(`Origen inválido. Valores permitidos: ${ORIGEN.join(", ")}`);
    }

    if (data.operacion && !isValidEnum(data.operacion as string, OPERACION)) {
        errors.push(`Operación inválida. Valores permitidos: ${OPERACION.join(", ")}`);
    }

    if (data.estado && !isValidEnum(data.estado as string, ESTADO_LEAD)) {
        errors.push(`Estado inválido. Valores permitidos: ${ESTADO_LEAD.join(", ")}`);
    }

    return errors;
}

/* ─── GET Leads ─── */

export async function getLeads(
    filters?: LeadFilters,
    pagination?: PaginationParams
) {
    const where: Record<string, unknown> = { deletedAt: null };

    if (filters?.estado && filters.estado.length > 0) {
        where.estado = { in: filters.estado };
    }

    if (filters?.zona) {
        where.zona = { contains: filters.zona };
    }

    if (filters?.operacion) {
        where.operacion = filters.operacion;
    }

    if (filters?.origen) {
        where.origen = filters.origen;
    }

    if (filters?.presupuestoMin !== undefined) {
        where.presupuesto = { ...(where.presupuesto as object || {}), gte: filters.presupuestoMin };
    }

    if (filters?.presupuestoMax !== undefined) {
        where.presupuesto = { ...(where.presupuesto as object || {}), lte: filters.presupuestoMax };
    }

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
    const in7Days = new Date(startOfDay.getTime() + 7 * 24 * 60 * 60 * 1000);

    if (filters?.proximaAccion === "VENCIDOS") {
        where.fechaAccion = { lt: startOfDay };
    } else if (filters?.proximaAccion === "HOY") {
        where.fechaAccion = { gte: startOfDay, lt: endOfDay };
    } else if (filters?.proximaAccion === "PROXIMOS_7_DIAS") {
        where.fechaAccion = { gte: startOfDay, lt: in7Days };
    } else if (filters?.proximaAccion === "SIN_FECHA") {
        where.fechaAccion = null;
    }

    if (filters?.search) {
        const searchTerm = filters.search;
        where.OR = [
            { fullName: { contains: searchTerm } },
            { phone: { contains: searchTerm } },
            { email: { contains: searchTerm } },
            { zona: { contains: searchTerm } },
            { notas: { contains: searchTerm } },
        ];
    }

    const [leads, total] = await Promise.all([
        prisma.lead.findMany({
            where,
            orderBy: [{ fechaAccion: "asc" }, { updatedAt: "desc" }],
            take: pagination?.limit ?? 50,
            skip: pagination?.offset ?? 0,
        }),
        prisma.lead.count({ where }),
    ]);

    return { leads, total };
}

/* ─── GET Sidebar Data ─── */

export async function getSidebarData() {
    const [allActiveLeads, totalClientes, recentClientes] = await Promise.all([
        prisma.lead.findMany({
            where: { deletedAt: null, estado: { notIn: ['PERDIDO'] } },
            select: { id: true, fullName: true, estado: true },
            orderBy: { createdAt: 'desc' }
        }),
        prisma.client.count(),
        prisma.client.findMany({
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: { id: true, fullName: true, zona: true }
        })
    ]);

    const pipelineGroups = allActiveLeads.reduce((acc: Record<string, { id: string; fullName: string; estado: string }[]>, lead: { id: string; fullName: string; estado: string }) => {
        if (!acc[lead.estado]) acc[lead.estado] = [];
        acc[lead.estado].push(lead);
        return acc;
    }, {});

    return { pipelineGroups, totalClientes, recentClientes };
}

/* ─── GET Leads agrupados por estado (para Kanban) ─── */

export async function getLeadsGroupedByStatus(filters?: LeadFilters) {
    const { leads } = await getLeads(filters, { limit: 500 });

    const grouped: Record<string, typeof leads> = {};
    for (const estado of ESTADO_LEAD) {
        grouped[estado] = [];
    }

    for (const lead of leads) {
        const estado = lead.estado as EstadoLead;
        if (grouped[estado]) {
            grouped[estado].push(lead as any);
        }
    }

    /* Ordenación por columna: vencidos primero, luego por fecha ascendente, sin fecha al final */
    const now = new Date();
    type LeadItem = typeof leads[number];
    for (const estado of ESTADO_LEAD) {
        grouped[estado].sort((a: LeadItem, b: LeadItem) => {
            const aOverdue = a.fechaAccion && new Date(a.fechaAccion) < now ? 1 : 0;
            const bOverdue = b.fechaAccion && new Date(b.fechaAccion) < now ? 1 : 0;

            // Vencidos primero
            if (aOverdue !== bOverdue) return bOverdue - aOverdue;

            // Con fecha antes que sin fecha
            if (a.fechaAccion && !b.fechaAccion) return -1;
            if (!a.fechaAccion && b.fechaAccion) return 1;

            // Ambos con fecha → la más próxima primero
            if (a.fechaAccion && b.fechaAccion) {
                return new Date(a.fechaAccion).getTime() - new Date(b.fechaAccion).getTime();
            }

            // Ambos sin fecha → más reciente primero
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        });
    }

    return grouped;
}

/* ─── GET Lead by ID ─── */

export async function getLeadById(id: string) {
    const lead = await prisma.lead.findFirst({
        where: { id, deletedAt: null },
        include: { client: true },
    });

    if (!lead) {
        return { error: "Lead no encontrado." };
    }

    return { lead };
}

/* ─── CREATE Lead ─── */

export async function createLead(data: {
    fullName: string;
    phone?: string;
    email?: string;
    origen?: string;
    operacion?: string;
    zona?: string;
    presupuesto?: number;
    proximaAccion?: string;
    fechaAccion?: string;
    notas?: string;
}) {
    const errors = validateLeadData(data);
    if (errors.length > 0) {
        return { error: errors.join(" ") };
    }

    const lead = await prisma.lead.create({
        data: {
            fullName: data.fullName.trim(),
            phone: data.phone?.trim() || null,
            email: data.email?.trim() || null,
            origen: data.origen || "WEB",
            operacion: data.operacion || "VENTA",
            zona: data.zona?.trim() || null,
            presupuesto: data.presupuesto ?? 0,
            proximaAccion: data.proximaAccion?.trim() || null,
            fechaAccion: data.fechaAccion ? new Date(data.fechaAccion) : null,
            notas: data.notas?.trim() || null,
        },
    });

    revalidatePath("/dashboard");
    revalidatePath("/leads");
    return { lead };
}

/* ─── UPDATE Lead ─── */

export async function updateLead(
    id: string,
    data: {
        fullName?: string;
        phone?: string;
        email?: string;
        origen?: string;
        operacion?: string;
        zona?: string;
        presupuesto?: number;
        estado?: string;
        resultadoCierre?: string;
        motivoPerdida?: string;
        proximaAccion?: string;
        fechaAccion?: string | null;
        notas?: string;
    }
) {
    const errors = validateLeadData(data);
    if (errors.length > 0) {
        return { error: errors.join(" ") };
    }

    const existing = await prisma.lead.findFirst({ where: { id, deletedAt: null } });
    if (!existing) {
        return { error: "Lead no encontrado." };
    }

    const lead = await prisma.lead.update({
        where: { id },
        data: {
            ...(data.fullName !== undefined && { fullName: data.fullName.trim() }),
            ...(data.phone !== undefined && { phone: data.phone.trim() || null }),
            ...(data.email !== undefined && { email: data.email.trim() || null }),
            ...(data.origen !== undefined && { origen: data.origen }),
            ...(data.operacion !== undefined && { operacion: data.operacion }),
            ...(data.zona !== undefined && { zona: data.zona.trim() || null }),
            ...(data.presupuesto !== undefined && { presupuesto: data.presupuesto }),
            ...(data.estado !== undefined && { estado: data.estado }),
            ...(data.resultadoCierre !== undefined && { resultadoCierre: data.resultadoCierre }),
            ...(data.motivoPerdida !== undefined && { motivoPerdida: data.motivoPerdida }),
            ...(data.proximaAccion !== undefined && { proximaAccion: data.proximaAccion.trim() || null }),
            ...(data.fechaAccion !== undefined && {
                fechaAccion: data.fechaAccion ? new Date(data.fechaAccion) : null,
            }),
            ...(data.notas !== undefined && { notas: data.notas.trim() || null }),
        },
    });

    revalidatePath("/dashboard");
    revalidatePath("/leads");
    revalidatePath(`/leads/${id}`);
    return { lead };
}

/* ─── UPDATE Lead Status (drag & drop optimizado) ─── */

export async function updateLeadStatus(id: string, estado: string) {
    if (!isValidEnum(estado, ESTADO_LEAD)) {
        return { error: `Estado inválido: ${estado}` };
    }

    const lead = await prisma.lead.update({
        where: { id },
        data: { estado },
    });

    revalidatePath("/dashboard");
    return { lead };
}

/* ─── DELETE Lead (soft delete) ─── */

export async function deleteLead(id: string) {
    const existing = await prisma.lead.findFirst({ where: { id, deletedAt: null } });
    if (!existing) {
        return { error: "Lead no encontrado." };
    }

    await prisma.lead.update({
        where: { id },
        data: { deletedAt: new Date() },
    });

    revalidatePath("/dashboard");
    revalidatePath("/leads");
    return { success: true };
}
