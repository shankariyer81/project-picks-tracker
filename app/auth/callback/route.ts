import { NextResponse, type NextRequest } from "next/server";
import { safeNext, withNext } from "@/lib/safe-next";
import { siteOrigin } from "@/lib/site-origin";
import { createClient } from "@/lib/supabase/server";

/** Google sends people here, through Supabase, after they approve the sign-in. */
export async function GET(request: NextRequest) {
  const origin = await siteOrigin();
  const params = request.nextUrl.searchParams;
  const next = safeNext(params.get("next"));
  const goTo = (path: string) => NextResponse.redirect(new URL(path, origin));

  if (params.get("error") === "access_denied") {
    return goTo("/sign-in?error=cancelled");
  }

  const code = params.get("code");
  if (!code) return goTo("/sign-in?error=failed");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return goTo("/sign-in?error=failed");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  // /welcome sends people on if they turn out to have a handle already.
  return goTo(profile ? next : withNext("/welcome", next));
}
