"use client";

import { Search } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";

export function ClientSearch({ initialSearch = "" }: { initialSearch?: string }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [searchQuery, setSearchQuery] = useState(initialSearch);
    const [isPending, startTransition] = useTransition();

    // Debounce manual simple
    const handleSearch = useCallback(
        (value: string) => {
            setSearchQuery(value);
            startTransition(() => {
                const params = new URLSearchParams(searchParams.toString());
                if (value) {
                    params.set("search", value);
                } else {
                    params.delete("search");
                }
                router.replace(`${pathname}?${params.toString()}`);
            });
        },
        [pathname, router, searchParams]
    );

    return (
        <div className="relative group/search w-full max-w-sm">
            <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${isPending ? "text-blue-400 animate-pulse" : "text-slate-500 group-focus-within/search:text-blue-400"}`} />
            <input
                type="text"
                placeholder="Buscar cliente por nombre, teléfono, zona..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-white/[0.04] border border-white/[0.08] rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all font-medium"
            />
        </div>
    );
}
