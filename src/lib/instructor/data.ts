import { learnerSession } from "@/lib/learner/records";
import type { Database } from "@/lib/supabase/database.types";

export async function instructorSession(writable = false) {
  const session = await learnerSession(writable);
  if (session.status !== "authenticated") return null;
  const [profile, role] = await Promise.all([
    session.client.from("instructors").select("*").eq("owner_id", session.user.id)
      .eq("status", "approved").order("created_at").limit(1).maybeSingle(),
    session.client.from("roles").select("role").eq("profile_id", session.user.id).eq("role", "instructor").maybeSingle(),
  ]);
  if (profile.error || role.error) throw new Error("Instructor access could not be verified");
  return profile.data && role.data ? { ...session, profile: profile.data } : null;
}

export type InstructorSession = NonNullable<Awaited<ReturnType<typeof instructorSession>>>;
export type Listing = Database["public"]["Tables"]["listings"]["Row"];
export type ListingTranslation = Database["public"]["Tables"]["listing_translations"]["Row"];
export const instructorTabs = ["overview", "profile", "listings", "applications", "notifications"] as const;
export const listingLanguages = ["az", "en", "tr", "ru"] as const;
export const listingLevels = ["beginner", "intermediate", "advanced", "allLevels"] as const;
export const listingFormats = ["inPerson", "liveOnline"] as const;

export async function instructorReference({ client }: InstructorSession) {
  const [categories, children, cities] = await Promise.all([
    client.from("categories").select("id,name_az,name_en").order("name_az"),
    client.from("subcategories").select("id,category_id,name_az,name_en").order("name_az"),
    client.from("cities").select("slug,name_az,name_en").order("name_az"),
  ]);
  if (categories.error || children.error || cities.error) throw new Error("Listing options could not be loaded");
  return { categories: categories.data, children: children.data, cities: cities.data };
}

export async function ownedListing({ client, profile }: InstructorSession, id: string) {
  const result = await client.from("listings")
    .select("*,listing_translations(*),listing_schedules(*),listing_images(*)")
    .eq("id", id).eq("instructor_id", profile.id).maybeSingle();
  if (result.error) throw new Error("Listing could not be loaded");
  return result.data;
}
