"use client";

import { useState, Suspense } from "react";
import { SidebarClient } from "./SidebarClient";
import { Menu, X } from "lucide-react";

export function DashboardFrame({
    user,
    children,
    sidebarData
}: {
    user: any,
    children: React.ReactNode,
    sidebarData: any
}) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <>
            {/* Nav Móvil / Header Superior */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-[#0a0f1e]/95 backdrop-blur-md border-b border-white/[0.06] flex items-center justify-between px-4 z-50">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 0h.008v.008h-.008V7.5Z" />
                        </svg>
                    </div>
                    <span className="font-bold text-white tracking-tight">CRM Inmo</span>
                </div>
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                    {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Sidebar Original oculto con tailwind md:flex, re-dibujado para móvil mediante layout flex absolute */}
            <aside className={`
                fixed inset-y-0 left-0 z-40 w-64 bg-black/95 backdrop-blur-xl border-r border-white/[0.06] transform transition-transform duration-300 ease-in-out
                md:relative md:translate-x-0 md:bg-black/20 flex flex-col md:flex-shrink-0
                ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
            `}>
                <div className="p-6 shrink-0 hidden md:block">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 0h.008v.008h-.008V7.5Z" />
                            </svg>
                        </div>
                        <span className="font-bold text-white tracking-tight truncate">CRM Inmo</span>
                    </div>
                </div>
                <div className="flex-1 overflow-hidden flex flex-col pt-16 md:pt-0" onClick={(e) => {
                    // Cierra Menú movil si tocaron un Link dentro
                    if ((e.target as HTMLElement).closest('a')) {
                        setIsMobileMenuOpen(false);
                    }
                }}>
                    <SidebarClient
                        user={user}
                        pipelineGroups={sidebarData.pipelineGroups}
                        totalClientes={sidebarData.totalClientes}
                        recentClientes={sidebarData.recentClientes}
                    />
                </div>
            </aside>

            {/* Backdrop Negro Móvil */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            <div className="flex-1 flex flex-col min-h-[100dvh] relative overflow-hidden pt-14 md:pt-0">
                {children}
            </div>
        </>
    );
}
