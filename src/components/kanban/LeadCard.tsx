"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Lead } from "@prisma/client";
import { useEffect, useState } from "react";

export function LeadCard({ lead, onClick }: { lead: Lead; onClick?: (lead: Lead) => void }) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: lead.id,
        data: {
            type: "Lead",
            lead,
        },
    });

    const style = {
        transition,
        transform: CSS.Transform.toString(transform),
    };

    const isOverdue =
        lead.fechaAccion && new Date(lead.fechaAccion) < new Date();

    const formatter = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
    });

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => onClick?.(lead)}
            className={`group relative flex flex-col gap-3 p-4 rounded-xl border transition-all cursor-grab active:cursor-grabbing
        ${isDragging ? "opacity-30 border-blue-500 shadow-xl scale-[1.02]" : "bg-[#111726] border-white/[0.06] hover:border-white/[0.12] hover:shadow-lg"}
      `}
        >
            <div className="flex items-start justify-between gap-2">
                <div>
                    <h4 className="font-semibold text-sm text-slate-100 line-clamp-1">{lead.fullName}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{lead.zona || "Sin zona asignada"}</p>
                </div>
                {lead.presupuesto > 0 && (
                    <span suppressHydrationWarning className="shrink-0 inline-flex items-center px-2 py-1 rounded-md bg-blue-500/10 text-blue-400 text-xs font-semibold ring-1 ring-inset ring-blue-500/20">
                        {mounted ? formatter.format(lead.presupuesto) : "..."}
                    </span>
                )}
            </div>

            <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5 text-slate-400">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                    <span suppressHydrationWarning className={mounted && isOverdue ? "text-red-400 font-medium" : ""}>
                        {mounted
                            ? (lead.fechaAccion
                                ? new Intl.DateTimeFormat("es-ES", { day: '2-digit', month: 'short' }).format(new Date(lead.fechaAccion))
                                : "Sin fecha")
                            : "..."}
                    </span>
                </div>
                {lead.proximaAccion && (
                    <div className="flex items-center gap-1.5 text-slate-400 truncate">
                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                        </svg>
                        <span className="truncate">{lead.proximaAccion}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
