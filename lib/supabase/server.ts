import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";

/** Make a new one for every request. Never share it between requests. */
export async function createClient() {
  // Supabase checks the clock to see if a session has expired, so this can never
  // be part of a page that's built ahead of time.
  await io();
  const cookieStore = await cookies();
  const { url, key } = supabaseEnv();

  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Pages can't write cookies. proxy.ts has already refreshed them.
        }
      },
    },
  });
}
