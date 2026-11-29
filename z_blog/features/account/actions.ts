"use server";
import { revalidatePath } from "next/cache";
import { createBillingAdminClient } from "@/features/billing/lib/billing-db";

import { requireUser } from "@/lib/auth/require-user";
import { isRequestId } from "@/features/billing/lib/stardust-config";
import { loadOrders, loadReading } from "./data";

export async function getMyOrders() {
  const { supabase, user } = await requireUser("/account");
  return loadOrders(supabase, user.id);
}

export async function getMyReading(id: string) {
  if (!isRequestId(id)) return null;
  const { supabase, user } = await requireUser("/account");
  return loadReading(supabase, user.id, id);
}

export async function updateMyLoveMirror(id: string, reflection: string | null) {
  if (typeof id !== "string" || !isRequestId(id) ||
      (reflection !== null && (typeof reflection !== "string" || reflection.length > 2000))) return false;
  const { user } = await requireUser("/account");
  const db = createBillingAdminClient();
  const target = () => db.from("stardust_requests");
  const { data, error } = await target().select("result")
    .eq("id", id).eq("user_id", user.id).eq("state", "completed")
    .eq("sku", "waite-multi").like("result->>mode", "relationship-%").maybeSingle();
  if (error || !data?.result) return false;

  const current = data.result;
  const previousVersion = typeof current.reflectionVersion === "number" ? current.reflectionVersion : null;
  const note = reflection?.trim();
  const next = { ...current };
  if (note) {
    next.reflection = note;
    next.reflectionPresent = true;
    next.reflectionVersion = (previousVersion ?? 0) + 1;
  } else {
    delete next.reflection;
    delete next.reflectionPresent;
    if (previousVersion !== null) next.reflectionVersion = previousVersion + 1;
  }
  let update = target().update({ result: reflection === null ? null : next })
    .eq("id", id).eq("user_id", user.id).eq("state", "completed")
    .eq("sku", "waite-multi").like("result->>mode", "relationship-%");
  if (reflection !== null) {
    update = previousVersion === null ? update.is("result->>reflectionVersion", null)
      : update.eq("result->>reflectionVersion", String(previousVersion));
  }
  const { data: updated, error: updateError } = await update.select("id").maybeSingle();
  if (updateError || !updated) return false;
  revalidatePath("/account");
  revalidatePath("/wallet");
  return true;
}
