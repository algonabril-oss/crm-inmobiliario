import { Suspense } from "react";
import { SidebarClient } from "./SidebarClient";
import { getSidebarData } from "@/app/actions/leads";

async function SidebarDataFetcher({ user }: { user: { id: string; name: string | null; email: string } }) {
    const { pipelineGroups, totalClientes, recentClientes } = await getSidebarData();
    return <SidebarClient user={user} pipelineGroups={pipelineGroups} totalClientes={totalClientes} recentClientes={recentClientes} />;
}

export function Sidebar({ user }: { user: { id: string; name: string | null; email: string } }) {
    return (
        <aside className="w-64 border-r border-white/[0.06] bg-black/20 flex flex-col hidden md:flex">
            <div className="p-6 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 0h.008v.008h-.008V7.5Z" />
                        </svg>
                    </div>
                    <span className="font-bold text-white tracking-tight truncate">CRM Inmo</span>
                </div>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">
                <Suspense fallback={<SidebarSkeleton user={user} />}>
                    <SidebarDataFetcher user={user} />
                </Suspense>
            </div>
        </aside>
    );
}

function SidebarSkeleton({ user }: { user: { id: string; name: string | null; email: string } }) {
    return (
        <>
            <div className="flex-1 px-4 space-y-1">
                <div className="h-10 bg-white/[0.02] rounded-xl animate-pulse mb-1" />
                <div className="h-10 bg-white/[0.02] rounded-xl animate-pulse" />

                <div className="mt-8 space-y-2">
                    <div className="h-3 w-28 bg-white/[0.02] rounded animate-pulse mb-4 ml-3" />
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-12 bg-white/[0.02] rounded-xl animate-pulse mx-0" />
                    ))}
                </div>
            </div>
            <div className="p-4 mt-auto">
                <div className="h-28 rounded-xl bg-white/[0.02] animate-pulse" />
            </div>
        </>
    );
}
