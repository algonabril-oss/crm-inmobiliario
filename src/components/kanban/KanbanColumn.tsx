"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Lead } from "@prisma/client";
import { LeadCard } from "./LeadCard";

interface KanbanColumnProps {
    id: string; // The status string
    title: string;
    leads: Lead[];
    onLeadClick?: (lead: Lead) => void;
}

export function KanbanColumn({ id, title, leads, onLeadClick }: KanbanColumnProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: id,
        data: {
            type: "Column",
            status: id,
        },
    });

    return (
        <div className="flex flex-col flex-shrink-0 w-80 max-h-full">
            {/* Column Header */}
            <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="font-semibold text-sm text-slate-300">{title}</h3>
                <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-1.5 rounded-full bg-white/[0.04] text-xs font-medium text-slate-400 border border-white/[0.06]">
                    {leads.length}
                </span>
            </div>

            {/* Droppable Area */}
            <div
                ref={setNodeRef}
                className={`flex-1 flex flex-col gap-3 p-2 -mx-2 rounded-2xl transition-colors min-h-[150px] overflow-y-auto
          ${isOver ? "bg-white/[0.02]" : ""}
        `}
            >
                <SortableContext items={leads.map(l => l.id)} strategy={verticalListSortingStrategy}>
                    {leads.map((lead) => (
                        <LeadCard key={lead.id} lead={lead} onClick={onLeadClick} />
                    ))}
                </SortableContext>

                {leads.length === 0 && (
                    <div className="flex-1 flex items-center justify-center border-2 border-dashed border-white/[0.05] rounded-xl text-sm text-slate-500 h-full">
                        Arrastra leads aquí
                    </div>
                )}
            </div>
        </div>
    );
}
