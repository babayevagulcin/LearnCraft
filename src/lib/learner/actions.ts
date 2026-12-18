"use server";

import { revalidatePath } from "next/cache";
import { normalizeContactPhone, readApplicationDraft, validContactPhone, validateApplication, type ApplicationResult } from "@/lib/course-application";
import { learnerContact, learnerSession, listingIdentifier } from "./records";

function accountChanged() {
  revalidatePath("/[locale]/account", "page");
}

export async function setListingFavorite(listingId: string, saved: boolean) {
  if (!listingIdentifier(listingId) || typeof saved !== "boolean") return "failed" as const;
  const session = await learnerSession();
  if (session.status !== "authenticated") return session.status;
  const { client, user } = session;
  const result = saved
    ? await client.from("favorites").insert({ listing_id: listingId })
    : await client.from("favorites").delete().eq("profile_id", user.id).eq("listing_id", listingId);
  if (result.error && !(saved && result.error.code === "23505")) return "failed" as const;
  accountChanged();
  return "saved" as const;
}

export async function loadApplicationForm(listingId: string) {
  if (!listingIdentifier(listingId)) return { status: "unavailable" as const };
  const session = await learnerSession();
  if (session.status !== "authenticated") return { status: session.status };
  try {
    const existing = await session.client.from("applications").select("status").eq("applicant_id", session.user.id)
      .eq("listing_id", listingId).maybeSingle();
    if (existing.error) return { status: "failed" as const };
    if (existing.data) return { status: "duplicate" as const, applicationStatus: existing.data.status };
    return { status: "ready" as const, contact: await learnerContact(session.client, session.user) };
  } catch {
    return { status: "failed" as const };
  }
}

export async function submitTrainingApplication(listingId: string, form: FormData): Promise<ApplicationResult | "invalid"> {
  if (!listingIdentifier(listingId)) return "unavailable";
  const session = await learnerSession();
  if (session.status === "guest") return "signInRequired";
  if (session.status !== "authenticated") return "unavailable";
  const draft = readApplicationDraft(form);
  if (Object.keys(validateApplication(draft)).length) return "invalid";
  const result = await session.client.rpc("submit_training_application", {
    p_listing_id: listingId, p_name: draft.name, p_email: draft.email,
    p_phone: normalizeContactPhone(draft.phone), p_message: draft.message, p_consent: draft.consent === "on",
  }).single();
  if (result.error?.code === "23505") return "duplicate";
  if (result.error?.code === "LC002" || result.error?.code === "42501") return "unavailable";
  if (result.error || !result.data?.application_id) return "failed";
  accountChanged();
  return "submitted";
}

export type AccountMutation = { result?: "success" | "failed" | "invalid" | "expired" | "changed" };

export async function saveProfile(_state: AccountMutation, form: FormData): Promise<AccountMutation> {
  const session = await learnerSession();
  if (session.status !== "authenticated") return { result: "expired" };
  const { name, email, phone } = readApplicationDraft(form);
  if (name.length < 2 || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || (phone && !validContactPhone(phone))) return { result: "invalid" };
  const result = await session.client.rpc("save_learner_profile", {
    p_name: name, p_email: email, p_phone: normalizeContactPhone(phone),
  }).single();
  if (result.error || !result.data?.saved) return { result: "failed" };
  accountChanged();
  return { result: "success" };
}

export async function withdrawApplication(id: string): Promise<AccountMutation> {
  if (!listingIdentifier(id)) return { result: "invalid" };
  const session = await learnerSession();
  if (session.status !== "authenticated") return { result: "expired" };
  const result = await session.client.from("applications").update({ status: "withdrawn" })
    .eq("id", id).eq("applicant_id", session.user.id).eq("status", "pending").select("id").maybeSingle();
  if (result.error) return { result: "failed" };
  accountChanged();
  return { result: result.data ? "success" : "changed" };
}

export async function markNotificationRead(id: string): Promise<AccountMutation> {
  if (!listingIdentifier(id)) return { result: "invalid" };
  const session = await learnerSession();
  if (session.status !== "authenticated") return { result: "expired" };
  const result = await session.client.from("notifications").update({ read_at: new Date().toISOString() })
    .eq("id", id).eq("recipient_id", session.user.id).is("read_at", null);
  if (result.error) return { result: "failed" };
  accountChanged();
  return { result: "success" };
}
