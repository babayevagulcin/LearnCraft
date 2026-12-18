"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { authPath, queryPath, type AuthLocale } from "@/lib/auth/paths";
import { learnerSession, listingIdentifier } from "@/lib/learner/records";
import { instructorSession, listingFormats, listingLanguages, listingLevels } from "./data";

export type InstructorResult = { result?: "saved" | "submitted" | "invalid" | "unavailable" | "failed" | "duplicate" | "capacity" | "incomplete" | "intakePaused" };
const value = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const bounded = (text: string, min: number, max: number) => text.length >= min && text.length <= max;
const refresh = () => {
  revalidatePath("/[locale]/account/instructor", "layout");
  revalidatePath("/[locale]/account", "page");
};

export async function instructorApplication(_state: InstructorResult, form: FormData): Promise<InstructorResult> {
  const session = await learnerSession();
  if (session.status !== "authenticated") return { result: "unavailable" };
  const kind = value(form, "kind");
  const name = value(form, "name");
  const statement = value(form, "statement");
  if ((kind !== "individual" && kind !== "center") || !bounded(name, 2, 120) || !bounded(statement, 10, 4000)) return { result: "invalid" };
  const response = await session.client.from("instructor_applications").insert({ kind, proposed_name: name, statement });
  if (response.error) return { result: response.error.code === "23505" ? "duplicate" : response.error.code === "LC002" ? "intakePaused" : "failed" };
  refresh();
  return { result: "submitted" };
}

export async function saveInstructorProfile(_state: InstructorResult, form: FormData): Promise<InstructorResult> {
  const session = await instructorSession(true);
  if (!session) return { result: "unavailable" };
  const name = value(form, "name"), az = value(form, "bio_az"), en = value(form, "bio_en");
  if (!bounded(name, 2, 120) || !bounded(az, 2, 5000) || en.length > 5000) return { result: "invalid" };
  const result = await session.client.from("instructors").update({
    name, bio_az: az, bio_en: en || null, city_slug: value(form, "city") || null, category_id: value(form, "category") || null,
  }).eq("id", session.profile.id).eq("owner_id", session.user.id).select("id").maybeSingle();
  if (result.error || !result.data) return { result: "failed" };
  refresh();
  revalidatePath("/[locale]/instructors/[slug]", "page");
  return { result: "saved" };
}

function listingCopy(form: FormData, locale: "az" | "en") {
  const field = (key: string) => value(form, `${key}_${locale}`);
  const lines = (key: string) => field(key).split("\n").map((line) => line.trim()).filter(Boolean);
  return {
    locale, title: field("title"), summary: field("summary"), description: field("description"),
    learning_outcomes: lines("outcomes"), curriculum: lines("curriculum").map((line) => {
      const [title, ...description] = line.split("|");
      return { title: title.trim(), description: description.join("|").trim() };
    }),
    prerequisites: field("prerequisites") || null, materials: field("materials") || null,
    audience: field("audience") || null, equipment: field("equipment") || null,
  };
}

export async function saveInstructorListing(locale: AuthLocale, id: string | null, _state: InstructorResult, form: FormData): Promise<InstructorResult> {
  const session = await instructorSession(true);
  if (!session) return { result: "unavailable" };
  if (id !== null && !listingIdentifier(id)) return { result: "invalid" };
  const kind = value(form, "kind");
  const format = listingFormats.find((option) => option === value(form, "format"));
  const level = listingLevels.find((option) => option === value(form, "level"));
  const languages = listingLanguages.filter((option) => form.getAll("language").includes(option));
  const rawPrice = value(form, "price"), rawCapacity = value(form, "capacity");
  const price = Number(rawPrice), capacity = rawCapacity ? Number(rawCapacity) : null;
  const weeks = kind === "course" ? Number(value(form, "weeks")) : null;
  const city = format === "inPerson" ? value(form, "city") : "";
  const category = value(form, "category");
  if ((kind !== "course" && kind !== "workshop") || !format || !level || !languages.length || !category
    || (format === "inPerson" && !city) || !/^\d+(\.\d{1,2})?$/.test(rawPrice) || price > 999999.99
    || (capacity !== null && (!Number.isInteger(capacity) || capacity < 1 || capacity > 10000))
    || (weeks !== null && (!Number.isInteger(weeks) || weeks < 1 || weeks > 104))) return { result: "invalid" };
  const copy = [listingCopy(form, "az"), listingCopy(form, "en")];
  if (!Object.entries(copy[1]).some(([key, val]) => key !== "locale" && (Array.isArray(val) ? val.length > 0 : Boolean(val)))) copy.pop();
  if (copy.some((text) => !bounded(text.title, 2, 180) || !bounded(text.summary, 2, 500) || !bounded(text.description, 2, 20000)
    || text.curriculum.some((item) => !item.title || !item.description))) return { result: "invalid" };
  const schedule = [];
  for (const line of value(form, "schedule").split("\n").map((line) => line.trim()).filter(Boolean)) {
    const match = /^(\d{4}-\d{2}-\d{2}) +(\d{2}:\d{2}) *- *(?:(\d{4}-\d{2}-\d{2}) +)?(\d{2}:\d{2})$/.exec(line);
    if (!match || schedule.length >= 104) return { result: "invalid" };
    const [, day, start, endDay = day, end] = match;
    const from = new Date(`${day}T${start}:00+04:00`), to = new Date(`${endDay}T${end}:00+04:00`);
    if (!(+from < +to)
      || new Date(+from + 4 * 3600000).toISOString().slice(0, 16) !== `${day}T${start}`
      || new Date(+to + 4 * 3600000).toISOString().slice(0, 16) !== `${endDay}T${end}`) return { result: "invalid" };
    schedule.push({ starts_at: from.toISOString(), ends_at: to.toISOString() });
  }
  if (new Set(schedule.map(({ starts_at }) => starts_at)).size !== schedule.length) return { result: "invalid" };
  const result = await session.client.rpc("save_instructor_listing", {
    p_instructor: session.profile.id, p_listing: {
      slug: `${kind}-${randomUUID()}`, kind, category_id: category, subcategory_id: value(form, "subcategory") || null,
      city_slug: city || null, venue: city ? value(form, "venue") || null : null, format, level, languages,
      price_azn: price, capacity, duration_weeks: weeks,
    },
    p_copy: copy, p_schedule: schedule, p_id: id,
  }).single();
  if (result.error || !result.data) return { result: result.error?.code === "23514" || result.error?.code === "23503" ? "invalid" : "failed" };
  refresh();
  if (!id) redirect(queryPath(authPath(locale, routes.instructorAccount), { tab: "listings", listing: result.data.listing_id }));
  return { result: "saved" };
}

export async function changeListingStatus(id: string, next: "in_review" | "archived" | "draft"): Promise<InstructorResult> {
  const session = await instructorSession(true);
  if (!session || !listingIdentifier(id) || !["in_review", "archived", "draft"].includes(next)) return { result: "unavailable" };
  const from = next === "in_review" ? ["draft"] as const : next === "archived" ? ["draft", "in_review", "published", "rejected"] as const
    : ["published", "rejected", "in_review"] as const;
  const result = await session.client.from("listings").update({ status: next }).eq("id", id)
    .eq("instructor_id", session.profile.id).in("status", from).select("id").maybeSingle();
  if (result.error || !result.data) return { result: result.error?.code === "23514" ? "incomplete" : "failed" };
  refresh();
  return { result: next === "in_review" ? "submitted" : "saved" };
}

export async function decideLearnerApplication(listingId: string, id: string, next: "accepted" | "rejected"): Promise<InstructorResult> {
  const session = await instructorSession(true);
  if (!session || !listingIdentifier(listingId) || !listingIdentifier(id) || (next !== "accepted" && next !== "rejected")) return { result: "unavailable" };
  const owned = await session.client.from("listings").select("id").eq("id", listingId).eq("instructor_id", session.profile.id).maybeSingle();
  if (owned.error || !owned.data) return { result: "unavailable" };
  const result = await session.client.from("applications").update({ status: next }).eq("id", id)
    .eq("listing_id", listingId).eq("status", "pending").select("id").maybeSingle();
  if (result.error || !result.data) return { result: result.error?.code === "23514" ? "capacity" : "failed" };
  refresh();
  return { result: "saved" };
}

export async function removeInstructorImage(listingId: string, imageId: string): Promise<InstructorResult> {
  const session = await instructorSession(true);
  if (!session || !listingIdentifier(listingId) || !listingIdentifier(imageId)) return { result: "unavailable" };
  const listing = await session.client.from("listings").select("id")
    .eq("id", listingId).eq("instructor_id", session.profile.id).eq("status", "draft").maybeSingle();
  if (!listing.data || listing.error) return { result: "unavailable" };
  const detached = await session.client.from("listing_images").delete().eq("id", imageId)
    .eq("listing_id", listingId).select("object_path").maybeSingle();
  if (!detached.data || detached.error) return { result: "failed" };
  const path = detached.data.object_path;
  if (path?.startsWith(`${session.user.id}/listing-`)) await session.client.storage.from("listing-media").remove([path]);
  refresh();
  return { result: "saved" };
}
