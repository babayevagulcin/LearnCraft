"use server";

import { revalidatePath } from "next/cache";
import { adminMutationClient } from "./data";
import type { Json } from "@/lib/supabase/database.types";
import { listingIdentifier } from "@/lib/learner/records";

type Operation = "reviewInstructor" | "reviewListing" | "archiveListing" | "setModerator" | "setInstructorStatus"
  | "saveCategory" | "saveSubcategory" | "reviewReport" | "saveSettings";
export type AdminMutation = { result?: "saved" | "invalid" | "denied" | "changed" | "conflict" | "failed" };

export async function manageAdmin(operation: Operation, id: string, _state: AdminMutation, form: FormData): Promise<AdminMutation> {
  const client = await adminMutationClient();
  if (!client) return { result: "denied" };
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const data: Record<string, Json> = { id };
  if (operation === "saveSettings") {
    data.training = form.get("training") === "on";
    data.instructor = form.get("instructor") === "on";
  } else if (operation === "saveCategory" || operation === "saveSubcategory") {
    if (id.length > 120 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(read("slug")) || read("slug").length > 80
      || read("nameAz").length < 2 || read("nameAz").length > 120 || read("nameEn").length > 120
      || read("descriptionAz").length > 2000 || read("descriptionEn").length > 2000) return { result: "invalid" };
    for (const key of ["slug", "nameAz", "nameEn", "parent", "descriptionAz", "descriptionEn"]) data[key] = read(key);
    data.home = form.get("home") === "on";
  } else {
    if (!listingIdentifier(id)) return { result: "invalid" };
    const status = read("status");
    const feedback = read("feedback");
    if (feedback.length > 1000 || (status === "rejected" && (operation === "reviewInstructor" || operation === "reviewListing") && feedback.length < 3)
      || (operation === "reviewReport" && ["resolved", "dismissed"].includes(status) && !feedback)) return { result: "invalid" };
    data.status = status;
    data.feedback = feedback;
  }
  const response = await client.rpc("admin_manage", { p_operation: operation, p_data: data }).single();
  if (response.error || !response.data?.saved) {
    const code = response.error?.code;
    return { result: code === "42501" ? "denied" : code === "LC003" ? "changed" : code === "23505" || code === "23503" ? "conflict"
      : code === "22023" || code === "22P02" || code === "23514" ? "invalid" : "failed" };
  }
  revalidatePath("/[locale]/account", "layout");
  return { result: "saved" };
}
