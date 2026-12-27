import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3000";

// Runs against the local Supabase started with `npm run db:start`.
export default defineConfig({
  testDir: "./e2e",
  use: { ...devices["iPhone SE (3rd gen)"], browserName: "chromium", baseURL },
  webServer: {
    command: "npm run build && npm run start -- -H 127.0.0.1",
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
      // The same well-known key for every local Supabase. Not a secret.
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
        "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH",
      CONTACT_EMAIL: "contact@example.com",
    },
  },
});
