import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { authCookies, developmentAuthConfig } from "./config";
import type { Database } from "@/lib/supabase/database.types";

export async function authClient(writable = false) {
  const config = developmentAuthConfig();
  if (!config) return null;
  const store = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    cookieOptions: { ...authCookies(config.secure), name: config.sessionCookie },
    cookies: {
      getAll: () => store.getAll(),
      setAll(cookiesToSet) {
        // Auth pages refresh sessions in Proxy before rendering.
        if (writable) cookiesToSet.forEach(({ name, value, options }) => store.set(name, value, options));
      },
    },
  });
}

export async function authAccount() {
  const client = await authClient();
  if (!client) return null;
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) return null;
  const roles = await client.from("roles").select("role").eq("profile_id", user.id);
  if (roles.error) throw new Error("Could not verify LearnCraft account roles");
  return { user, roles: roles.data.map(({ role }) => role), client };
}
