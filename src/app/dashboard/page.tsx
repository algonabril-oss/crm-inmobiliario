import { getLeadsGroupedByStatus } from "@/app/actions/leads";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import { NewLeadButton } from "@/components/kanban/NewLeadButton";
import type { LeadFilters } from "@/lib/types";

// Page should not match static caching easily because of DB data
export const dynamic = "force-dynamic";

export default async function DashboardPage(props: {
    searchParams?: Promise<{ search?: string; estado?: string }>;
}) {
    const searchParams = await props.searchParams;

    const filters: LeadFilters = {
        // Si necesitas parsear estados de URLs complejas puedes hacerlo aquí
        search: searchParams?.search,
    };

    const initialData = await getLeadsGroupedByStatus(filters);

    return (
        <main className="flex-1 flex flex-col h-full bg-[#0a0f1e] overflow-hidden">
            {/* Header Pipeline */}
            <header className="shrink-0 border-b border-white/[0.06] bg-black/20 backdrop-blur-md sticky top-0 z-10">
                <div className="px-6 py-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-tight">Pipeline Comercial</h1>
                        <p className="text-sm text-slate-400 mt-0.5">Gestión de oportunidades y seguimiento</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative group">
                            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-blue-400 transition-colors" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Buscar lead, teléfono..."
                                defaultValue={filters.search}
                                className="w-64 pl-9 pr-4 py-2 text-sm bg-white/[0.04] border border-white/[0.08] rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                            />
                        </div>
                        <button className="h-9 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm font-medium text-slate-200 hover:bg-white/[0.08] transition-colors flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                            </svg>
                            Filtros
                        </button>
                        <NewLeadButton />
                    </div>
                </div>
            </header>

            {/* Kanban Board Area */}
            <KanbanBoard initialData={initialData} />
        </main>
    );
}
