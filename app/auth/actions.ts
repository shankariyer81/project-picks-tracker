"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { safeNext, withNext } from "@/lib/safe-next";
import { siteOrigin } from "@/lib/site-origin";
import { createClient } from "@/lib/supabase/server";

export async function signInWithGoogle(formData: FormData) {
  const next = safeNext(formData.get("next"));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: withNext(`${await siteOrigin()}/auth/callback`, next),
    },
  });
  redirect(error ? "/sign-in?error=failed" : data.url);
}

export async function signOut() {
  const supabase = await createClient();
  // "local" signs out this browser only, not the person's other devices.
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/");
}
