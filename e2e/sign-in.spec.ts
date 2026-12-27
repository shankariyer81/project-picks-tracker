import { createServerClient } from "@supabase/ssr";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { safeNext } from "../lib/safe-next";

const SITE = "http://127.0.0.1:3000";
const SUPABASE = "http://127.0.0.1:54321";
const MAIL = "http://127.0.0.1:54324";
const KEY = "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";

const unique = () => Math.random().toString(36).slice(2, 10);

/**
 * Tests can't sign in to a real Google account, so they use an emailed link.
 * It comes back through the same /auth/callback page that Google uses.
 */
async function signIn(page: Page, context: BrowserContext, next = "/") {
  const email = `${unique()}@example.com`;
  const supabase = createServerClient(SUPABASE, KEY, {
    cookies: {
      getAll: () => [],
      setAll: (cookies) =>
        context.addCookies(
          cookies.map(({ name, value }) => ({ name, value, url: SITE })),
        ),
    },
  });
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${SITE}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  expect(error).toBeNull();

  let link = "";
  await expect(async () => {
    const found = await fetch(
      `${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`,
    ).then((r) => r.json());
    const mail = await fetch(
      `${MAIL}/api/v1/message/${found.messages[0].ID}`,
    ).then((r) => r.json());
    link = mail.HTML.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&");
  }).toPass();
  await page.goto(link);
}

test("the Google button asks Supabase for Google and our callback", async ({
  page,
}) => {
  let authorize = "";
  await page.route(`${SUPABASE}/auth/v1/authorize**`, (route) => {
    authorize = route.request().url();
    return route.fulfill({ body: "stopped before Google" });
  });
  await page.goto("/sign-in?next=/privacy");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByText("stopped before Google")).toBeVisible();

  const params = new URL(authorize).searchParams;
  expect(params.get("provider")).toBe("google");
  expect(params.get("redirect_to")).toBe(
    `${SITE}/auth/callback?next=%2Fprivacy`,
  );
});

test("a new person chooses a handle, returns to where they were and signs out", async ({
  page,
  context,
}) => {
  const handle = `fan_${unique()}`;
  await signIn(page, context, "/privacy");
  await expect(page).toHaveURL("/welcome?next=%2Fprivacy");

  const input = page.getByLabel("Handle", { exact: true });
  const save = page.getByRole("button", { name: "Save handle" });
  const problem = page.locator("#handle-error");

  await input.fill("ab");
  await save.click();
  await expect(problem).toHaveText("Too short. Use at least 3 characters.");
  await expect(input).toHaveValue("ab");

  await input.fill("Bad Name!");
  await save.click();
  await expect(problem).toHaveText("Use lowercase letters only.");

  await input.fill(handle);
  await save.click();
  await expect(page).toHaveURL("/privacy");
  await expect(page.getByText(`@${handle}`)).toBeVisible();

  // Someone with a handle can't choose a second one.
  await page.goto("/welcome");
  await expect(page).toHaveURL("/");

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(`@${handle}`)).toHaveCount(0);
});

test("a taken handle is refused", async ({ page, context, browser }) => {
  const handle = `fan_${unique()}`;
  await signIn(page, context);
  await page.getByLabel("Handle", { exact: true }).fill(handle);
  await page.getByRole("button", { name: "Save handle" }).click();
  await expect(page).toHaveURL("/");

  const other = await browser.newContext({ baseURL: SITE });
  const otherPage = await other.newPage();
  await signIn(otherPage, other);
  await otherPage.getByLabel("Handle", { exact: true }).fill(handle);
  await otherPage.getByRole("button", { name: "Save handle" }).click();
  await expect(otherPage.locator("#handle-error")).toHaveText(
    `@${handle} is taken. Try another.`,
  );
  await other.close();
});

test("someone who left before choosing a handle is asked again", async ({
  page,
  context,
}) => {
  await signIn(page, context);
  await expect(page).toHaveURL("/welcome");
  await page.goto("/");
  await page.getByRole("link", { name: "Choose your handle" }).click();
  await expect(page).toHaveURL("/welcome");
});

test("cancelled, broken and signed-out visits explain themselves", async ({
  page,
}) => {
  await page.goto("/auth/callback?error=access_denied");
  await expect(page.getByText("You cancelled the Google sign-in")).toBeVisible();

  await page.goto("/auth/callback?code=made-up");
  await expect(page.getByText("That sign-in didn't work")).toBeVisible();

  await page.goto("/welcome");
  await expect(page).toHaveURL("/sign-in?next=%2Fwelcome");
});

test("the privacy page is readable signed out and gives a contact", async ({
  page,
}) => {
  await page.goto("/privacy");
  await expect(
    page.getByRole("link", { name: "contact@example.com" }),
  ).toBeVisible();
});

test("only addresses on this site are allowed after sign-in", () => {
  expect(safeNext("/events/ufc-dallas?x=1#top")).toBe(
    "/events/ufc-dallas?x=1#top",
  );
  for (const bad of [
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/.//evil.com",
    "javascript:alert(1)",
    "",
    null,
    ["/a"],
  ]) {
    expect(safeNext(bad)).toBe("/");
  }
});
