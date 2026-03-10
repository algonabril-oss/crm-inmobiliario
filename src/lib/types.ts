/* ============================================================
   Enums de negocio — definidos como constantes TypeScript
   porque SQLite no soporta enums nativos de Prisma.
   ============================================================ */

export const ORIGEN = ["WEB", "PORTAL", "REFERIDO", "FRIO"] as const;
export const OPERACION = ["VENTA", "ALQUILER", "TRASPASO"] as const;
export const ESTADO_LEAD = [
    "NUEVO",
    "CONTACTADO",
    "VISITA",
    "OFERTA",
    "CERRADO",
    "PERDIDO",
] as const;
export const RESULTADO_CIERRE = ["GANADO", "PERDIDO"] as const;

export type Origen = (typeof ORIGEN)[number];
export type Operacion = (typeof OPERACION)[number];
export type EstadoLead = (typeof ESTADO_LEAD)[number];
export type ResultadoCierre = (typeof RESULTADO_CIERRE)[number];

/* Labels legibles para la UI */
export const ESTADO_LEAD_LABELS: Record<EstadoLead, string> = {
    NUEVO: "Nuevo",
    CONTACTADO: "Contactado",
    VISITA: "Visita",
    OFERTA: "Oferta",
    CERRADO: "Cerrado",
    PERDIDO: "Perdido",
};

export const ORIGEN_LABELS: Record<Origen, string> = {
    WEB: "Web",
    PORTAL: "Portal",
    REFERIDO: "Referido",
    FRIO: "Frío",
};

export const OPERACION_LABELS: Record<Operacion, string> = {
    VENTA: "Venta",
    ALQUILER: "Alquiler",
    TRASPASO: "Traspaso",
};

/* Tipo para filtros del Kanban */
export interface LeadFilters {
    search?: string;
    zona?: string;
    operacion?: Operacion;
    origen?: Origen;
    presupuestoMin?: number;
    presupuestoMax?: number;
    proximaAccion?: "VENCIDOS" | "HOY" | "PROXIMOS_7_DIAS" | "SIN_FECHA";
    estado?: EstadoLead[];
}

export interface PaginationParams {
    limit?: number;
    offset?: number;
}
