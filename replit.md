# Sky Passport

A mobile-first personal travel passport, with an editable introduction name,
airport-based flight logging, country stamps, and year-by-year travel statistics.

## Run & operate

- `artifacts/claude-design: web` serves the working app at `/`.
- `artifacts/api-server: API Server` serves `/api`.
- `pnpm run typecheck` checks all packages.
- `pnpm --filter @workspace/api-spec run codegen` regenerates API hooks and validators.
- `pnpm --filter @workspace/db run push` applies development schema changes.
- Calculation tests:
  `pnpm --filter @workspace/api-server exec esbuild src/lib/travel.test.ts --bundle --platform=node --format=esm --outfile=../../generated-artifacts/travel.test.mjs`
  then `node --test generated-artifacts/travel.test.mjs`.

## Source designs and working app

- Preserve `artifacts/claude-design/index.html`, the original self-contained design board.
- Working frontend: `artifacts/claude-design/app/index.html` and `app/src/`.
- Vite's root is `app`; assets are in the artifact's `public/`; builds go to `dist/public`.
- `python scripts/extract-passport-designs.py` decodes the board into readable
  HTML references in ignored `generated-artifacts/design-reference/` and preserves font licenses.
- Match the supplied onboarding, passport, stamps, buttons, page flipping, and stats.

## Authentication and persistence

- Replit-managed Clerk; web API calls use session cookies, not manually attached tokens.
- Every profile and flight query is scoped to the authenticated Clerk identity.
- PostgreSQL/Drizzle schema: `lib/db/src/schema/passport.ts`.
- Contract: `lib/api-spec/openapi.yaml`.
- API: `artifacts/api-server/src/routes/passport.ts`.
- Never insert example flights into actual user passports.
- Arrival dates remain calendar strings (`YYYY-MM-DD`), not timestamps.
- Development and published Clerk environments have separate account stores.
- Publish applies managed production schema changes. Never add startup DDL.

## Product rules

- The app was made for Bee; the name is editable on the welcome page and in settings.
- The supplied illustration is the default passport portrait. Settings can upload a private replacement, remove the photo, or restore the default; photo choices sync across devices.
- Photo uploads use App Storage, not database blobs or local disk. Preserve existing Clerk authentication and enforce account ownership for uploads and image serving.
- The user explicitly chose cross-device synchronization.
- The app background must look consistent everywhere, following the dotted notebook texture.
- Every fresh site open or refresh starts the five-paper swipe-away opening, revealing the H2B33 passport and zooming out before entering the app. Do not remember completion across reloads.
- Signup callbacks and completion are the exception: skip the papers on the signup callback and once on the return to onboarding. Consume the redirect marker so later normal visits and refreshes still show the opening.
- After the opening, signed-out visitors enter the welcome/onboarding page; signed-in users enter their home page. Keep the existing account-setup and sign-in callback handling intact.
- Each arrival abroad earns a stamp. Home is excluded from countries and arrival
  stamps; departing home adds a small departure stamp.
- Distance is an approximate great-circle calculation, not a recorded flight path.
- Air time is estimated as distance at 800 km/h plus 30 minutes per flight.
- Countries are distinct non-home arrival countries; cities are distinct endpoint cities.
- A year's new countries exclude destinations visited in prior years.
- Saves, edits, deletes, and home-country changes must update passport and stats.
- Refetch across devices without overwriting open forms.

## Geography

- Bundled reference data: roughly 9,000 IATA airports, 250 countries and territories.
- Sources and attribution: `artifacts/api-server/src/data/README.md`.
- Refresh with `python scripts/import-passport-geography.py`.
- No paid airport or flight service is required for manual flight logging.
