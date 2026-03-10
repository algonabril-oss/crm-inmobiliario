"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { logout } from "@/app/actions/auth";
import * as Accordion from "@radix-ui/react-accordion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { ESTADO_LEAD, ESTADO_LEAD_LABELS } from "@/lib/types";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface LeadStub {
    id: string;
    fullName: string;
    estado: string;
}

interface ClientStub {
    id: string;
    fullName: string;
    zona: string | null;
}

interface SidebarClientProps {
    user: { id: string; name: string | null; email: string };
    pipelineGroups: Record<string, LeadStub[]>;
    totalClientes: number;
    recentClientes: ClientStub[];
}

// Iconos dinámicos por estado del Lead
const STATUS_ICONS: Record<string, React.ReactNode> = {
    NUEVO: (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
        </svg>
    ),
    CONTACTADO: (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.48-4.18-7.076-7.076l1.293-.97c.362-.271.527-.733.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
        </svg>
    ),
    VISITA: (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
        </svg>
    ),
    OFERTA: (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6Z" />
        </svg>
    ),
    CERRADO: (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
    )
};

export function SidebarClient({ user, pipelineGroups, totalClientes, recentClientes }: SidebarClientProps) {
    const pathname = usePathname();
    const [searchQuery, setSearchQuery] = useState("");

    const isPipelineActive = pathname === "/dashboard" || pathname.startsWith("/dashboard/leads");
    const isClientesActive = pathname.startsWith("/dashboard/clientes");

    const filteredPipelineGroups = useMemo(() => {
        if (!searchQuery.trim()) return pipelineGroups;
        const lowerQuery = searchQuery.toLowerCase();
        const filtered: Record<string, LeadStub[]> = {};
        for (const estado in pipelineGroups) {
            filtered[estado] = pipelineGroups[estado].filter(l =>
                l.fullName.toLowerCase().includes(lowerQuery)
            );
        }
        return filtered;
    }, [pipelineGroups, searchQuery]);

    return (
        <>
            <nav className="flex-1 px-4 space-y-1 overflow-y-auto pb-4">
                <Link
                    href="/dashboard"
                    className={cn(
                        "group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer mb-2 sticky top-0 bg-[#0a0f1e]/90 backdrop-blur z-10",
                        isPipelineActive
                            ? "text-white"
                            : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                    )}
                >
                    <div className="flex items-center gap-3">
                        <svg className="w-5 h-5 flex-shrink-0 text-blue-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Zm0 0H4.5m0 12h9.75M10.5 18a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Zm0 0H4.5m0-6h9.75M10.5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Zm0 0H4.5" />
                        </svg>
                        PIPELINE VIEW
                    </div>
                </Link>

                <div className="px-3 mb-3">
                    <div className="relative group/search">
                        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within/search:text-blue-400 transition-colors" />
                        <input
                            type="text"
                            placeholder="Buscar en pipeline..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-3 py-1.5 text-xs bg-black/40 border border-white/[0.06] rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all font-medium"
                        />
                    </div>
                </div>

                {/* Pipeline Accordions */}
                <Accordion.Root type="multiple" defaultValue={isPipelineActive ? ["NUEVO", "VISITA", "OFERTA"] : []} className="w-full space-y-1 mb-6">
                    {ESTADO_LEAD.filter(estado => estado !== 'PERDIDO').map((estado) => {
                        const leadsInState = filteredPipelineGroups[estado] || [];
                        if (estado === "CERRADO" && leadsInState.length === 0) return null; // Hide Cerrado if empty

                        return (
                            <Accordion.Item key={estado} value={estado} className="border-b-0 overflow-hidden">
                                <Accordion.Header className="flex cursor-pointer mt-1">
                                    <Accordion.Trigger className={cn(
                                        "group flex-1 flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer [&[data-state=open]>div>svg.chevron]:rotate-180",
                                        isPipelineActive
                                            ? "text-slate-300 hover:bg-white/[0.04]"
                                            : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                                    )}>
                                        <div className="flex items-center gap-3">
                                            <span className={isPipelineActive ? "text-blue-400" : "text-slate-500"}>
                                                {STATUS_ICONS[estado]}
                                            </span>
                                            {ESTADO_LEAD_LABELS[estado]}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {leadsInState.length > 0 && (
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/[0.06] text-slate-300 group-hover:bg-white/[0.1]">
                                                    {leadsInState.length}
                                                </span>
                                            )}
                                            <svg className="chevron w-4 h-4 text-slate-500 transition-transform duration-200" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                            </svg>
                                        </div>
                                    </Accordion.Trigger>
                                </Accordion.Header>

                                <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                                    <div className="pt-1 pb-2 pl-9 pr-2 space-y-0.5 relative">
                                        {/* Vertical line connector */}
                                        <div className="absolute left-[21px] top-0 bottom-3 w-px bg-white/[0.06]" />

                                        {leadsInState.length > 0 ? (
                                            leadsInState.map((lead) => (
                                                <Link
                                                    key={lead.id}
                                                    href={`/dashboard?edit_lead=${lead.id}`}
                                                    className="block px-3 py-1.5 rounded-lg transition-colors hover:bg-blue-500/10 cursor-pointer group/item relative"
                                                >
                                                    <div className="absolute left-[-15px] top-1/2 -mt-px w-2.5 h-px bg-white/[0.06] group-hover/item:bg-blue-500/30" />
                                                    <p className="font-medium text-xs text-slate-400 truncate group-hover/item:text-blue-300">{lead.fullName}</p>
                                                </Link>
                                            ))
                                        ) : (
                                            <div className="px-3 py-2 rounded-lg items-center">
                                                <p className="text-[10px] text-slate-600 italic">Vacio</p>
                                            </div>
                                        )}
                                    </div>
                                </Accordion.Content>
                            </Accordion.Item>
                        );
                    })}
                </Accordion.Root>

                {/* Clientes Accordion */}
                <Accordion.Root
                    type="single"
                    defaultValue={isClientesActive ? "clientes-accordion" : undefined}
                    collapsible
                    className="w-full"
                >
                    <Accordion.Item value="clientes-accordion" className="border-b-0 overflow-hidden">
                        <Accordion.Header className="flex cursor-pointer mt-1">
                            <Accordion.Trigger className={cn(
                                "group flex-1 flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer [&[data-state=open]>div>svg.chevron]:rotate-180",
                                isClientesActive
                                    ? "bg-blue-600/10 text-blue-400"
                                    : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                            )}>
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                    </svg>
                                    Clientes
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={cn(
                                        "px-2 py-0.5 rounded-full text-[10px] font-bold",
                                        isClientesActive ? "bg-blue-500/20 text-blue-300" : "bg-white/[0.06] text-slate-300 group-hover:bg-white/[0.1]"
                                    )}>
                                        {totalClientes}
                                    </span>
                                    <svg className="chevron w-4 h-4 text-slate-500 transition-transform duration-200" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                    </svg>
                                </div>
                            </Accordion.Trigger>
                        </Accordion.Header>

                        <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                            <div className="pt-2 pb-1 pl-10 pr-2 space-y-1">
                                {recentClientes.length > 0 ? (
                                    <>
                                        <div className="mb-2">
                                            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Recientes</span>
                                        </div>
                                        {recentClientes.map(cliente => (
                                            <Link
                                                key={cliente.id}
                                                href={`/dashboard/clientes/${cliente.id}`}
                                                className="block px-3 py-2 rounded-lg transition-colors hover:bg-white/[0.04] cursor-pointer group/item"
                                            >
                                                <p className="font-medium text-sm text-slate-300 truncate group-hover/item:text-slate-100">{cliente.fullName}</p>
                                                <p className="text-xs text-slate-500 truncate mt-0.5">{cliente.zona || "Sin zona asignada"}</p>
                                            </Link>
                                        ))}
                                        <div className="pt-2 mt-2 border-t border-white/[0.06]">
                                            <Link
                                                href="/dashboard/clientes"
                                                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-blue-400 hover:bg-blue-500/10 transition-colors"
                                            >
                                                Ver todos los clientes
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                                                </svg>
                                            </Link>
                                        </div>
                                    </>
                                ) : (
                                    <div className="px-3 py-3 rounded-lg border border-dashed border-white/[0.06] flex items-center justify-center">
                                        <p className="text-xs text-slate-500 text-center">No hay clientes recientes</p>
                                    </div>
                                )}
                            </div>
                        </Accordion.Content>
                    </Accordion.Item>
                </Accordion.Root>
            </nav>

            <div className="p-4 mt-auto border-t border-white/[0.06]">
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                            {(user.name || user.email).charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-200 truncate">{user.name || "Administrador"}</p>
                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => logout()}
                        className="w-full mt-3 px-3 py-2 flex items-center justify-center gap-2 text-xs font-medium text-slate-400 bg-white/[0.02] hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                        </svg>
                        Cerrar Sesión
                    </button>
                </div>
            </div>
        </>
    );
}
