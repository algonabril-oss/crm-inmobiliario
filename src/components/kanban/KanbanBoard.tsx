"use client";

import { useState, useTransition } from "react";
import {
    DndContext,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects,
} from "@dnd-kit/core";
import type { DragStartEvent, DragOverEvent, DragEndEvent } from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import { ESTADO_LEAD_LABELS, ESTADO_LEAD, type EstadoLead } from "@/lib/types";
import { KanbanColumn } from "./KanbanColumn";
import { LeadCard } from "./LeadCard";
import { updateLeadStatus } from "@/app/actions/leads";
import { LeadSlideOver } from "./LeadSlideOver";

// Usamos el mismo type que SlideOver para evitar lints
type KanbanLead = {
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

interface KanbanBoardProps {
    initialData: Record<string, any[]>;
}

export function KanbanBoard({ initialData }: KanbanBoardProps) {
    const [columns, setColumns] = useState(initialData);
    const [activeLead, setActiveLead] = useState<KanbanLead | null>(null);
    const [activeOriginalColumn, setActiveOriginalColumn] = useState<string | null>(null);
    const [editingLead, setEditingLead] = useState<KanbanLead | null>(null);
    const [isPending, startTransition] = useTransition();

    const searchParams = useSearchParams();
    const router = useRouter();

    useEffect(() => {
        const editId = searchParams.get("edit_lead");
        if (editId) {
            let foundLead: KanbanLead | undefined;
            for (const col of Object.values(columns)) {
                foundLead = col.find((l: any) => l.id === editId);
                if (foundLead) break;
            }
            if (foundLead) {
                setEditingLead(foundLead);
            }
        } else {
            setEditingLead(null);
        }
    }, [searchParams, columns]);

    function handleCloseSlideOver() {
        setEditingLead(null);
        if (searchParams.get("edit_lead")) {
            router.replace("/dashboard");
        }
    }

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // Requires minimum movement to detect drag, allowing clicks to pass through
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    function handleDragStart(event: DragStartEvent) {
        const { active } = event;
        const lead = active.data.current?.lead as KanbanLead;
        if (lead) {
            setActiveLead(lead);
            setActiveOriginalColumn(lead.estado);
        }
    }

    function handleDragOver(event: DragOverEvent) {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const isActiveALead = active.data.current?.type === "Lead";
        const isOverAColumn = over.data.current?.type === "Column";

        if (!isActiveALead) return;

        const activeLeadData = active.data.current?.lead as KanbanLead;
        const activeColumnId = activeLeadData.estado;
        const overColumnId = isOverAColumn ? over.id : over.data.current?.lead?.estado;

        if (!activeColumnId || !overColumnId || activeColumnId === overColumnId) return;

        // Actualización optimista: mover tarjeta de columna visualmente
        setColumns((prev) => {
            const activeItems = [...prev[activeColumnId]];
            const overItems = [...prev[overColumnId]];

            const activeIndex = activeItems.findIndex((l) => l.id === activeId);
            if (activeIndex === -1) return prev;

            const [movedLead] = activeItems.splice(activeIndex, 1);

            // Update the state object so the card reflects the new column internally
            const updatedLead = { ...movedLead, estado: overColumnId as string };
            overItems.push(updatedLead);

            return {
                ...prev,
                [activeColumnId]: activeItems,
                [overColumnId]: overItems,
            };
        });
    }

    function handleDragEnd(event: DragEndEvent) {
        setActiveLead(null);
        const { active, over } = event;

        if (!over) {
            setActiveOriginalColumn(null);
            return;
        }

        const activeLeadId = active.id as string;
        const isOverAColumn = over.data.current?.type === "Column";
        const overColumnId = isOverAColumn ? over.id : over.data.current?.lead?.estado;

        // Si el item se soltó en una columna diferente a la original, persistir en BD
        if (activeOriginalColumn && overColumnId && activeOriginalColumn !== overColumnId) {
            startTransition(async () => {
                const res = await updateLeadStatus(activeLeadId, overColumnId as string);
                if (res.error) {
                    console.error("Error updating lead status:", res.error);
                }
            });
        }

        setActiveOriginalColumn(null);
    }

    function handleLeadUpdated(updatedLead: KanbanLead) {
        setColumns(prev => {
            const colId = updatedLead.estado;
            if (!prev[colId]) return prev;
            const newCol = prev[colId].map((l: any) => l.id === updatedLead.id ? updatedLead : l);
            return { ...prev, [colId]: newCol };
        });
    }

    function handleLeadConverted(leadId: string) {
        setColumns(prev => {
            let foundLead: KanbanLead | undefined;
            let originalColId = "";
            for (const col of Object.keys(prev)) {
                foundLead = prev[col].find((l: any) => l.id === leadId);
                if (foundLead) {
                    originalColId = col;
                    break;
                }
            }

            if (!foundLead) return prev;

            const newPrevOriginal = prev[originalColId].filter(l => l.id !== leadId);
            foundLead = { ...foundLead, estado: "CERRADO", resultadoCierre: "GANADO" };

            const newColClosed = [...prev["CERRADO"]];
            if (originalColId !== "CERRADO") {
                newColClosed.push(foundLead);
            } else {
                const idx = newColClosed.findIndex(l => l.id === leadId);
                if (idx !== -1) newColClosed[idx] = foundLead;
                else newColClosed.push(foundLead);
            }

            return {
                ...prev,
                [originalColId]: newPrevOriginal,
                "CERRADO": newColClosed
            };
        });
    }

    const dropAnimation = {
        sideEffects: defaultDropAnimationSideEffects({
            styles: {
                active: {
                    opacity: "0.4",
                },
            },
        }),
    };

    return (
        <div className="flex-1 overflow-x-auto overflow-y-hidden">
            <div className="h-full flex px-6 pb-6 pt-4 gap-6 items-start w-max md:w-full">
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                >
                    {ESTADO_LEAD.map((estado) => (
                        <KanbanColumn
                            key={estado}
                            id={estado}
                            title={ESTADO_LEAD_LABELS[estado]}
                            leads={columns[estado] || []}
                            onLeadClick={(lead) => router.push(`/dashboard?edit_lead=${lead.id}`)}
                        />
                    ))}

                    <DragOverlay dropAnimation={dropAnimation}>
                        {activeLead ? <LeadCard lead={activeLead} /> : null}
                    </DragOverlay>
                </DndContext>
            </div>

            <LeadSlideOver
                lead={editingLead}
                isOpen={!!editingLead}
                onClose={handleCloseSlideOver}
                onLeadUpdated={handleLeadUpdated}
                onLeadConverted={handleLeadConverted}
            />
        </div>
    );
}
