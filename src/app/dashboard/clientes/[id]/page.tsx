import { getClientById } from "@/app/actions/clients";
import { notFound } from "next/navigation";
import Link from "next/link";
import { OPERACION_LABELS, type Operacion, type EstadoLead, ESTADO_LEAD_LABELS } from "@/lib/types";
import { ArrowLeft, UserRound, Phone, Mail, MapPin, Euro, FileText, Calendar, Building2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ClienteDetailPage(props: {
    params: Promise<{ id: string }>;
}) {
    const params = await props.params;
    const { client, error } = await getClientById(params.id);

    if (error || !client) {
        notFound();
    }

    const formatter = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
    });

    return (
        <main className="flex-1 flex flex-col h-full bg-[#0a0f1e] overflow-y-auto">
            {/* Header Mínimo y Back button */}
            <header className="shrink-0 border-b border-white/[0.06] bg-black/20 backdrop-blur-md sticky top-0 z-10">
                <div className="px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/dashboard/clientes"
                            className="p-2 -ml-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.04] transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
                                {client.fullName}
                                <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-semibold ring-1 ring-inset ring-emerald-500/20">
                                    Cliente Activo
                                </span>
                            </h1>
                            <p className="text-sm text-slate-400 mt-0.5">Captado el {new Intl.DateTimeFormat("es-ES", { dateStyle: "long" }).format(new Date(client.createdAt))}</p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="p-6 max-w-5xl mx-auto w-full space-y-6">

                {/* Panel de Datos Principales */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                        <section className="bg-white/[0.02] border border-white/[0.04] rounded-2xl p-6">
                            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                                <UserRound className="w-4 h-4 text-blue-400" />
                                Información de Contacto
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Correo Electrónico</p>
                                    <p className="text-sm text-slate-200 font-medium">{client.email || <span className="text-slate-600 italic">No especificado</span>}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Teléfono</p>
                                    <p className="text-sm text-slate-200 font-medium">{client.phone || <span className="text-slate-600 italic">No especificado</span>}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Zona Geográfica</p>
                                    <p className="text-sm text-slate-200 font-medium">{client.zona || <span className="text-slate-600 italic">No especificada</span>}</p>
                                </div>
                            </div>
                        </section>

                        <section className="bg-white/[0.02] border border-white/[0.04] rounded-2xl p-6">
                            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                                <FileText className="w-4 h-4 text-blue-400" />
                                Historial y Notas
                            </h2>
                            <div className="p-4 bg-black/20 rounded-xl min-h-[120px] border border-white/[0.02]">
                                {client.notas ? (
                                    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{client.notas}</p>
                                ) : (
                                    <p className="text-sm text-slate-600 italic text-center mt-8">Sin notas registradas para este cliente.</p>
                                )}
                            </div>
                        </section>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-blue-600/5 border border-blue-500/10 rounded-2xl p-6">
                            <h2 className="text-base font-semibold text-blue-400 mb-4 flex items-center gap-2">
                                <Building2 className="w-4 h-4" />
                                Datos Comerciales
                            </h2>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs font-medium text-blue-400/60 mb-1">Tipo de Operación</p>
                                    <p className="text-sm text-slate-200 font-medium px-3 py-1.5 bg-black/20 rounded-lg inline-block">{OPERACION_LABELS[client.operacion as Operacion]}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-blue-400/60 mb-1 flex items-center gap-1.5"><Euro className="w-3.5 h-3.5" /> Presupuesto Estimado</p>
                                    <p className="text-[15px] text-emerald-400 font-semibold">{(client.presupuesto ?? 0) > 0 ? formatter.format(client.presupuesto as number) : "Indefinido"}</p>
                                </div>
                            </div>
                        </div>

                        {client.lead && (
                            <div className="bg-white/[0.02] border border-white/[0.04] rounded-2xl p-6">
                                <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-slate-400" />
                                    Origen de la Conversión
                                </h2>
                                <p className="text-xs text-slate-400 mb-3 leading-relaxed">Este cliente fue convertido exitosamente desde nuestro Pipeline Comercial.</p>

                                <div className="p-3 bg-black/20 rounded-xl border border-white/[0.02] space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-slate-500">ID Lead Original</span>
                                        <span className="text-[10px] font-mono text-slate-400 bg-white/[0.04] px-1.5 py-0.5 rounded">{client.lead.id.split('-')[0]}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-slate-500">Estado Previo</span>
                                        <span className="text-[10px] font-medium text-slate-300 bg-white/[0.04] px-1.5 py-0.5 rounded">{ESTADO_LEAD_LABELS[client.lead.estado as EstadoLead]}</span>
                                    </div>

                                    <Link href={`/dashboard?edit_lead=${client.lead.id}`} className="mt-3 w-full flex items-center justify-center gap-2 text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 py-2 rounded-lg transition-colors">
                                        Inspeccionar Lead original
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </main>
    );
}
