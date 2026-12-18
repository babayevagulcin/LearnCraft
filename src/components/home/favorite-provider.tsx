"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { setListingFavorite } from "@/lib/learner/actions";

type Status = "loading" | "authenticated" | "guest" | "unavailable";
type FavoriteControls = {
  enabled: boolean;
  status: Status;
  listingIds: ReadonlySet<string>;
  change: (id: string, saved: boolean) => ReturnType<typeof setListingFavorite>;
};
const FavoriteContext = createContext<FavoriteControls | null>(null);

export function useFavorites() {
  return useContext(FavoriteContext);
}

export function FavoriteProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const [status, setStatus] = useState<Status>(enabled ? "loading" : "unavailable");
  const [listingIds, setListingIds] = useState<ReadonlySet<string>>(() => new Set());
  const pending = useRef(new Set<string>());
  const mutationVersion = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    let controller: AbortController | undefined;
    async function refresh() {
      if (pending.current.size) return;
      controller?.abort();
      const current = new AbortController();
      controller = current;
      const version = mutationVersion.current;
      try {
        const response = await fetch("/api/learner/favorites", { cache: "no-store", signal: current.signal });
        const data = response.ok ? await response.json() as { listingIds: string[] } : null;
        if (current.signal.aborted || version !== mutationVersion.current) return;
        setStatus(response.ok ? "authenticated" : response.status === 401 ? "guest" : "unavailable");
        setListingIds(new Set(data?.listingIds ?? []));
      } catch {
        if (!current.signal.aborted && version === mutationVersion.current) setStatus("unavailable");
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      controller?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [enabled, pathname]);

  async function change(id: string, saved: boolean) {
    if (pending.current.has(id)) return "failed";
    pending.current.add(id);
    mutationVersion.current += 1;
    try {
      const outcome = await setListingFavorite(id, saved);
      if (outcome === "saved") {
        setListingIds((current) => {
          const next = new Set(current);
          if (saved) next.add(id);
          else next.delete(id);
          return next;
        });
        setStatus("authenticated");
      } else if (outcome === "guest") {
        setListingIds(new Set());
        setStatus("guest");
      }
      return outcome;
    } catch {
      return "failed";
    } finally {
      pending.current.delete(id);
    }
  }

  return <FavoriteContext.Provider value={{ enabled, status, listingIds, change }}>{children}</FavoriteContext.Provider>;
}
