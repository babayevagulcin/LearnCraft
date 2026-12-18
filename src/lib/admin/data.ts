import type { Json } from "@/lib/supabase/database.types";
import { authAccount, authClient } from "@/lib/auth/session";

export type AdminAccount = NonNullable<Awaited<ReturnType<typeof authAccount>>>;
export const adminSections = ["overview", "instructorApplications", "listings", "users", "instructors", "categories",
  "subcategories", "reports", "settings", "history"] as const;
export type AdminSection = (typeof adminSections)[number];

export const adminStatuses = {
  overview: [], instructorApplications: ["pending", "approved", "rejected"],
  listings: ["in_review", "published", "rejected", "draft", "archived"],
  users: ["learner", "instructor", "moderator", "admin"], instructors: ["approved", "pending", "rejected"],
  categories: [], subcategories: [], reports: ["open", "reviewing", "resolved", "dismissed"],
  settings: [], history: ["instructors", "instructor_applications", "listings", "reports", "users", "categories", "subcategories", "platform_settings"],
} as const;

export function asRecord(value: Json | undefined): Record<string, Json | undefined> {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export function field(value: Json | undefined) {
  return typeof value === "string" ? value : "";
}

export async function adminMutationClient() {
  const client = await authClient(true);
  if (!client) return null;
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) return null;
  const role = await client.from("roles").select("role").eq("profile_id", user.id).eq("role", "admin").maybeSingle();
  return !role.error && role.data ? client : null;
}
