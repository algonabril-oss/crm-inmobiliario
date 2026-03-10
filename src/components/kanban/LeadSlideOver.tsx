"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ORIGEN, OPERACION, RESULTADO_CIERRE, ESTADO_LEAD_LABELS } from "@/lib/types";
import { format } from "date-fns";
import { updateLead } from "@/app/actions/leads";
import { convertLeadToClient } from "@/app/actions/clients";
import { useRouter } from "next/navigation";

// Provisional Lead Type matching DB schema to avoid Prisma direct imports on Edge / Client
export type SlideOverLead = {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
    origen: string;
    operacion: string;
    zona: string | null;
    presupuesto: number;
    estado: string;
    proximaAccion: string | null;
    fechaAccion: Date | null;
    notas: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    resultadoCierre: string | null;
    motivoPerdida: string | null;
    userId: string;
    client?: any | null;
};

interface LeadSlideOverProps {
    lead: SlideOverLead | null;
    isOpen: boolean;
    onClose: () => void;
    onLeadUpdated: (lead: SlideOverLead) => void;
    onLeadConverted: (leadId: string) => void;
}

export function LeadSlideOver({ lead, isOpen, onClose, onLeadUpdated, onLeadConverted }: LeadSlideOverProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    if (!lead) return null;

    async function handleSubmit(formData: FormData) {
        if (!lead) return;
        setError(null);

        // Parse fields
        const fullName = formData.get("fullName") as string;
        const email = formData.get("email") as string;
        const phone = formData.get("phone") as string;
        const origen = formData.get("origen") as string;
        const operacion = formData.get("operacion") as string;
        const zona = formData.get("zona") as string;
        const presupuestoRaw = formData.get("presupuesto") as string;
        const presupuesto = presupuestoRaw ? parseFloat(presupuestoRaw) : 0;

        const proximaAccion = formData.get("proximaAccion") as string;
        const fechaAccionRaw = formData.get("fechaAccion") as string;
        // For date inputs, value is YYYY-MM-DD
        const fechaAccion = fechaAccionRaw ? new Date(fechaAccionRaw).toISOString() : null;

        const notas = formData.get("notas") as string;

        // Optimistic Update
        const updatedLeadData: SlideOverLead = {
            ...lead,
            fullName,
            email,
            phone,
            origen,
            operacion,
            zona,
            presupuesto,
            proximaAccion,
            fechaAccion: fechaAccion ? new Date(fechaAccion) : null,
            notas,
            updatedAt: new Date(),
        };

        onLeadUpdated(updatedLeadData);

        // Save to DB
        startTransition(async () => {
            const result = await updateLead(lead.id, {
                fullName,
                email,
                phone,
                origen,
                operacion,
                zona,
                presupuesto,
                proximaAccion,
                fechaAccion,
                notas,
            });

            if (result.error) {
                setError(result.error);
                // We could revert optimistic update here, but for V1 we just show error
            } else {
                router.refresh();
                onClose();
            }
        });
    }

    function handleConvert() {
        if (!lead) return;
        setError(null);
        startTransition(async () => {
            // Si no es CERRADO aún, primero deberíamos cerrarlo
            if (lead.estado !== "CERRADO") {
                await updateLead(lead.id, { estado: "CERRADO", resultadoCierre: "GANADO" });
            }
            const res = await convertLeadToClient(lead.id);
            if (res.error) {
                setError(res.error);
            } else {
                onLeadConverted(lead.id);
                router.refresh();
                onClose();
            }
        });
    }

    // Formatting date for the native date picker YYYY-MM-DD
    const defaultDate = lead.fechaAccion ? format(new Date(lead.fechaAccion), "yyyy-MM-dd") : "";

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
                    />

                    {/* Slide Over Panel */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 right-0 w-full md:w-[500px] bg-[#0a0f1e] border-l border-white/[0.06] shadow-2xl z-50 flex flex-col"
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06] bg-black/20 shrink-0">
                            <div>
                                <h2 className="text-lg font-bold text-white">Editar Lead</h2>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/[0.06] text-slate-300">
                                        {ESTADO_LEAD_LABELS[lead.estado as keyof typeof ESTADO_LEAD_LABELS] || lead.estado}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-slate-400 hover:text-white hover:bg-white/[0.04] rounded-lg transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form action={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {error && (
                                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                                        {error}
                                    </div>
                                )}

                                {/* Contacto & Detalles */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">Contacto</h3>

                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Nombre Completo</label>
                                        <input
                                            name="fullName"
                                            defaultValue={lead.fullName}
                                            required
                                            className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-colors"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Teléfono</label>
                                            <input
                                                name="phone"
                                                defaultValue={lead.phone || ""}
                                                className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
                                            <input
                                                name="email"
                                                type="email"
                                                defaultValue={lead.email || ""}
                                                className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Info Comercial */}
                                <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                                    <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">Info Comercial</h3>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Operación</label>
                                            <select
                                                name="operacion"
                                                defaultValue={lead.operacion}
                                                className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors appearance-none"
                                            >
                                                {OPERACION.map(op => <option key={op} value={op} className="bg-[#0a0f1e] text-white">{op}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Origen</label>
                                            <select
                                                name="origen"
                                                defaultValue={lead.origen}
                                                className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors appearance-none"
                                            >
                                                {ORIGEN.map(o => <option key={o} value={o} className="bg-[#0a0f1e] text-white">{o}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Zona de Interés</label>
                                            <input
                                                name="zona"
                                                defaultValue={lead.zona || ""}
                                                className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Presupuesto (€)</label>
                                            <input
                                                name="presupuesto"
                                                type="number"
                                                defaultValue={lead.presupuesto}
                                                className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Planificación */}
                                <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                                    <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">Planificación</h3>

                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Próxima Acción (ej. Llamar para seguir, Visitar piso)</label>
                                        <input
                                            name="proximaAccion"
                                            defaultValue={lead.proximaAccion || ""}
                                            className="w-full bg-blue-500/5 border border-blue-500/20 rounded-xl px-3 py-2 text-sm text-blue-100 placeholder:text-blue-500/30 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors"
                                            placeholder="¿Qué es lo siguiente?"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Fecha de Acción</label>
                                        <input
                                            name="fechaAccion"
                                            type="date"
                                            defaultValue={defaultDate}
                                            className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors [color-scheme:dark]"
                                        />
                                    </div>
                                </div>

                                {/* Notas */}
                                <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                                    <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">Notas & Historial</h3>
                                    <textarea
                                        name="notas"
                                        defaultValue={lead.notas || ""}
                                        rows={4}
                                        className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-colors resize-none"
                                        placeholder="Registra conversaciones, detalles importantes..."
                                    />
                                </div>

                            </div>

                            {/* Footer Actions */}
                            <div className="p-4 border-t border-white/[0.06] bg-black/20 shrink-0 flex flex-col gap-3">
                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="w-full h-10 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-600/20 transition-colors flex items-center justify-center disabled:opacity-50"
                                >
                                    {isPending ? "Guardando..." : "Guardar Cambios"}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleConvert}
                                    disabled={isPending}
                                    className="w-full h-10 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center disabled:opacity-50"
                                >
                                    <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                    </svg>
                                    Convertir en Cliente
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
