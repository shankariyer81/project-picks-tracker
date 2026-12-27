import "server-only";
import { cache } from "react";
import { createClient } from "./supabase/server";

export type Viewer =
  | { state: "signed-out" }
  | { state: "needs-handle" }
  | { state: "ready"; id: string; handle: string };

/** Who is looking at the page. Runs once per request, however often it's called. */
export const getViewer = cache(async (): Promise<Viewer> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims.sub;
  if (!id) return { state: "signed-out" };

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("handle")
    .eq("id", id)
    .maybeSingle();
  // Don't mistake a database problem for a new user.
  if (error) throw new Error(`Couldn't load the profile: ${error.message}`);

  return profile
    ? { state: "ready", id, handle: profile.handle }
    : { state: "needs-handle" };
});
