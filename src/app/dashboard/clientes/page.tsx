import { getClients } from "@/app/actions/clients";
import { ClientSearch } from "@/components/clientes/ClientSearch";
import Link from "next/link";
import { OPERACION_LABELS, type Operacion } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ClientesPage(props: {
    searchParams?: Promise<{ search?: string; limit?: string; offset?: string }>;
}) {
    const searchParams = await props.searchParams;
    const search = searchParams?.search || "";
    const limit = Number(searchParams?.limit) || 50;
    const offset = Number(searchParams?.offset) || 0;

    const { clients, total } = await getClients({ search, limit, offset });

    const formatter = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
    });

    return (
        <main className="flex-1 flex flex-col h-full bg-[#0a0f1e] overflow-hidden">
            {/* Header */}
            <header className="shrink-0 border-b border-white/[0.06] bg-black/20 backdrop-blur-md sticky top-0 z-10">
                <div className="px-6 py-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-tight">Directorio de Clientes</h1>
                        <p className="text-sm text-slate-400 mt-0.5">Cartera total: <span className="text-blue-400 font-semibold">{total}</span> clientes consolidados</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <ClientSearch initialSearch={search} />
                    </div>
                </div>
            </header>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden p-4 md:p-6 flex flex-col">
                <div className="border border-white/[0.08] rounded-2xl bg-[#111726]/50 backdrop-blur-sm overflow-hidden shadow-2xl flex-1 flex flex-col">
                    <div className="overflow-x-auto flex-1">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-white/[0.02] border-b border-white/[0.06] text-slate-400 text-xs uppercase font-semibold tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Cliente</th>
                                    <th className="px-6 py-4">Contacto</th>
                                    <th className="px-6 py-4">Interés</th>
                                    <th className="px-6 py-4">Presupuesto</th>
                                    <th className="px-6 py-4">Fecha Conversión</th>
                                    <th className="px-6 py-4 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.04]">
                                {clients.length > 0 ? (
                                    clients.map((client: any) => (
                                        <tr key={client.id} className="hover:bg-white/[0.02] transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 font-bold flex items-center justify-center shrink-0 border border-blue-500/20">
                                                        {client.fullName.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-slate-200">{client.fullName}</p>
                                                        <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[150px]">{client.zona || "Sin zona asignada"}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    {client.email ? (
                                                        <a href={`mailto:${client.email}`} className="text-blue-400 hover:text-blue-300 transition-colors">{client.email}</a>
                                                    ) : (
                                                        <span className="text-slate-500 italic">Sin Email</span>
                                                    )}
                                                    {client.phone ? (
                                                        <a href={`tel:${client.phone}`} className="text-slate-300 hover:text-white transition-colors">{client.phone}</a>
                                                    ) : (
                                                        <span className="text-slate-500 italic">Sin Teléfono</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2 py-1 rounded-md bg-white/[0.06] text-slate-300 text-xs font-medium border border-white/[0.04]">
                                                    {OPERACION_LABELS[client.operacion as Operacion]}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {client.presupuesto && client.presupuesto > 0 ? (
                                                    <span className="font-medium text-emerald-400">
                                                        {formatter.format(client.presupuesto)}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-500">—</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-slate-400">
                                                    {new Intl.DateTimeFormat("es-ES", {
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric"
                                                    }).format(new Date(client.createdAt))}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Link
                                                    href={`/dashboard/clientes/${client.id}`}
                                                    className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-400 hover:bg-blue-500/10 border border-transparent hover:border-blue-500/20 transition-all opacity-0 group-hover:opacity-100"
                                                >
                                                    Ver Ficha
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                            <div className="flex flex-col items-center justify-center space-y-3">
                                                <svg className="w-10 h-10 text-slate-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
                                                </svg>
                                                <p className="text-base font-medium text-slate-300">No hay clientes consolidados</p>
                                                <p className="text-sm">No se encontraron resultados para la búsqueda actual.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    );
}
