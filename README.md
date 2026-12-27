# MMA Picks

MMA fans make dated picks in public, and the site keeps score.

Next.js, Supabase and Vercel. The site is live from `main`.

## Run it on your computer

You need Node 22 or later and Docker.

```sh
npm install
npm run db:start            # local Supabase, with the tables set up
cp .env.example .env.local  # fill in the URL and publishable key it printed
npm run dev
```

Google sign-in needs real Google keys, so it stops at Google's page locally.

## Tests

Both need `npm run db:start` first.

```sh
npm run typecheck && npm run lint
npm run test:db    # database rules
npm run test:e2e   # the main flows in a phone-sized browser
```

## Database changes

Every change is a file in `supabase/migrations`. Apply it to the test project
first, then to the live one. Never edit a file that has already been applied.

## Settings kept outside the code

See [docs/setup.md](docs/setup.md).
