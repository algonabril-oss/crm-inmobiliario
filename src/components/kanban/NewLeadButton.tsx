"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { createLead } from "@/app/actions/leads";
import { toast } from "sonner";
import { OPERACION } from "@/lib/types";

export function NewLeadButton() {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsLoading(true);

        const formData = new FormData(e.currentTarget);
        const data = {
            fullName: formData.get("fullName") as string,
            email: formData.get("email") as string,
            phone: formData.get("phone") as string,
            zona: formData.get("zona") as string,
            operacion: formData.get("operacion") as string,
            presupuesto: Number(formData.get("presupuesto")) || 0,
        };

        const res = await createLead(data);

        setIsLoading(false);

        if (res.error) {
            toast.error(res.error);
        } else {
            toast.success("Lead creado correctamente.");
            setIsOpen(false);
            router.refresh();
        }
    }

    return (
        <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
            <Dialog.Trigger asChild>
                <button className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 text-sm font-semibold transition-colors flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Nuevo Lead
                </button>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border border-white/[0.08] bg-[#111726] p-6 shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-2xl text-slate-200">
                    <Dialog.Title className="text-lg font-semibold text-white tracking-tight">
                        Añadir Nuevo Lead
                    </Dialog.Title>
                    <Dialog.Description className="text-sm text-slate-400">
                        Ingresa los detalles financieros y de contacto del prospecto. Se asignará estado NUEVO por defecto.
                    </Dialog.Description>

                    <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-slate-400">Nombre Completo <span className="text-red-400">*</span></label>
                            <input required name="fullName" type="text" className="w-full px-3 py-2 bg-black/40 border border-white/[0.06] rounded-lg focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-sm" placeholder="Ej. Juan Pérez" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-slate-400">Email</label>
                                <input name="email" type="email" className="w-full px-3 py-2 bg-black/40 border border-white/[0.06] rounded-lg focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-sm" placeholder="juan@email.com" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-slate-400">Teléfono</label>
                                <input name="phone" type="text" className="w-full px-3 py-2 bg-black/40 border border-white/[0.06] rounded-lg focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-sm" placeholder="+34 600..." />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-medium text-slate-400">Zona de Interés</label>
                            <input name="zona" type="text" className="w-full px-3 py-2 bg-black/40 border border-white/[0.06] rounded-lg focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-sm" placeholder="Ej. Madrid Centro" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-slate-400">Operación <span className="text-red-400">*</span></label>
                                <select name="operacion" defaultValue="VENTA" className="w-full px-3 py-2 bg-black/40 border border-white/[0.06] rounded-lg focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-sm">
                                    {OPERACION.map(op => <option key={op} value={op} className="bg-[#111726]">{op}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-slate-400">Presupuesto Mínimo (€)</label>
                                <input name="presupuesto" type="number" min="0" step="1000" className="w-full px-3 py-2 bg-black/40 border border-white/[0.06] rounded-lg focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-sm" placeholder="0" />
                            </div>
                        </div>

                        <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/[0.06]">
                            <Dialog.Close asChild>
                                <button type="button" disabled={isLoading} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/[0.04] transition-colors">
                                    Cancelar
                                </button>
                            </Dialog.Close>
                            <button type="submit" disabled={isLoading} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors disabled:opacity-50 flex items-center gap-2">
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Creando...
                                    </>
                                ) : "Crear Lead"}
                            </button>
                        </div>
                    </form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
