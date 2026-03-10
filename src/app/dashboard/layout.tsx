import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Toaster } from "sonner";
import { DashboardFrame } from "../../components/DashboardFrame";
import { getSidebarData } from "@/app/actions/leads";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();

    if (!session) {
        redirect("/login");
    }

    const sidebarData = await getSidebarData();

    return (
        <div className="flex bg-[#0a0f1e] min-h-[100dvh] text-slate-100 font-sans overflow-hidden">
            <DashboardFrame user={session} sidebarData={sidebarData}>
                {children}
            </DashboardFrame>
            <Toaster position="top-right" theme="dark" closeButton richColors />
        </div>
    );
}
