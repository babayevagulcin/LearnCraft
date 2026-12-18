import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/** Public, stateless reader. Authenticated server sessions will use a separate client. */
export function createPublicSupabaseClient(url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {

  if (!url || !key) throw new Error("The public Supabase URL and publishable key must be configured");
  // Local CLI installations can also expose a legacy anon JWT. Never accept service-role keys here.
  if (!key.startsWith("sb_publishable_")) {
    const payload = key.split(".")[1];
    let claims: { role?: string };
    try {
      claims = JSON.parse(atob((payload ?? "").replace(/-/g, "+").replace(/_/g, "/")));
    } catch {
      throw new Error("Expected a Supabase publishable key or legacy anon key");
    }
    if (claims?.role !== "anon") throw new Error("Expected a Supabase publishable key or legacy anon key");
  }

  const endpoint = new URL(url);
  if (endpoint.protocol !== "https:" && !(endpoint.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname))) {
    throw new Error("Supabase requires HTTPS outside local development");
  }

  return createClient<Database>(endpoint.href, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
