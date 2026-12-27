# Accounts and settings

These live in dashboards, not in the code. Never commit a secret or paste one
into a chat.

| | Live | Test |
|---|---|---|
| Used by | The live site (`main`) | Vercel previews of pull requests |
| Supabase project | `mma-picks-live` (`jwgbgdwrtubzirmzandx`) | `mma-picks-test` (`ijnmzabsmuwvdyjwgerh`) |

## Google sign-in

1. In [Google Auth Platform](https://console.cloud.google.com/auth/overview),
   create a project and fill in the app name and contact email. Choose
   **External** as the audience.
2. Under **Clients**, create a client of type **Web application**. Add these
   **Authorized redirect URIs**:
   - `https://jwgbgdwrtubzirmzandx.supabase.co/auth/v1/callback`
   - `https://ijnmzabsmuwvdyjwgerh.supabase.co/auth/v1/callback`
3. Under **Audience**, press **Publish app**. Until then, only people on the
   test user list can sign in.
4. In Supabase, open **Authentication > Sign In / Providers > Google** for
   [live](https://supabase.com/dashboard/project/jwgbgdwrtubzirmzandx/auth/providers)
   and [test](https://supabase.com/dashboard/project/ijnmzabsmuwvdyjwgerh/auth/providers).
   Turn it on and paste the client ID and secret into each.
5. On the same page, turn **Email** off in both. Sign-in is Google only.

## Where Supabase may send people after sign-in

In **Authentication > URL Configuration**
([live](https://supabase.com/dashboard/project/jwgbgdwrtubzirmzandx/auth/url-configuration)),
set **Site URL** to `https://mma-picks.vercel.app` and add
`https://mma-picks.vercel.app/**` as a redirect URL. If this is wrong, people land on the wrong page after Google.

## Vercel

The project is `mma-picks`. The Supabase URL and publishable key are already
set for live and previews. `CONTACT_EMAIL` is shown publicly on the privacy
page. After changing a setting, redeploy for it to take effect.
