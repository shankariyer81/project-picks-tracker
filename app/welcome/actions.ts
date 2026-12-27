"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { handleProblem } from "@/lib/handle";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";

export type HandleFormState = { handle: string; error: string | null };

export async function chooseHandle(
  _previous: HandleFormState,
  formData: FormData,
): Promise<HandleFormState> {
  const handle = String(formData.get("handle") ?? "").trim();
  const next = safeNext(formData.get("next"));

  const problem = handleProblem(handle);
  if (problem) return { handle, error: problem };

  const supabase = await createClient();
  const { data: result, error } = await supabase.rpc("choose_handle", {
    new_handle: handle,
  });

  if (!error && (result === "ok" || result === "already_chosen")) {
    // The header is shared by every page, so refresh it to show the new handle.
    revalidatePath("/", "layout");
    redirect(next);
  }
  // The database refuses signed-out callers outright (42501).
  if (result === "signed_out" || error?.code === "42501") redirect("/sign-in");
  if (result === "taken") {
    return { handle, error: `@${handle} is taken. Try another.` };
  }
  return { handle, error: "That didn't save. Please try again." };
}
