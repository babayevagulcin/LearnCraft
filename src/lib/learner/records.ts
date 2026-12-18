import { authClient } from "@/lib/auth/session";
import type { User } from "@supabase/supabase-js";

export function listingIdentifier(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
}

export async function learnerSession(writable = true) {
  const client = await authClient(writable);
  if (!client) return { status: "unavailable" as const };
  const { data: { user }, error } = await client.auth.getUser();
  if (error && (error.name === "AuthRetryableFetchError" || error.status === 429 || (error.status ?? 0) >= 500)) {
    return { status: "unavailable" as const };
  }
  if (error || !user) return { status: "guest" as const };
  return { status: "authenticated" as const, client, user };
}

type Client = NonNullable<Awaited<ReturnType<typeof authClient>>>;

export async function learnerContact(client: Client, user: User) {
  const [profile, contact] = await Promise.all([
    client.from("profiles").select("display_name").eq("id", user.id).single(),
    client.from("profile_contacts").select("email, phone").eq("profile_id", user.id).maybeSingle(),
  ]);
  if (profile.error || contact.error) throw new Error("Unable to load the learner profile");
  return { name: profile.data.display_name, email: contact.data?.email ?? user.email ?? "", phone: contact.data?.phone ?? "" };
}
