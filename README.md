# Skypass

**Skypass** is a mobile-first personal digital passport web app built for Bee to log flights, collect country stamps, and explore year-by-year travel statistics. It pairs a tactile dotted-notebook aesthetic and flippable **H2B33 Passport** booklet with cross-device account sync, airport-based flight logging, and an interactive paper-stack opening.

## What You Can Do

- **Swipe into your passport**: Clear a stack of five travel papers on each visit to uncover the H2B33 passport underneath.
- **Flip through your passport**: Browse your personal ID page, arrival stamps for every country visited abroad, departure stamps from home, and a closing prompt for your next trip.
- **Log past flights by airport**: Search ~9,000 IATA airports worldwide, record arrival dates, and edit or delete flights anytime.
- **View travel stats**: Track countries visited, cities, total distance flown, estimated air time, and new countries per year.
- **Personalize your profile**: Edit your passport name, choose your home country, and upload, remove, or restore the default illustrated portrait.

## Build & Design Decisions

Several deliberate product and UX choices shaped Skypass over the course of building it:

- **Personal first, still editable**: The welcome screen greets Bee by default, while letting the user tap their name directly (or edit it in Settings) to personalize the passport.
- **Sync across devices**: Travel history, profile preferences, and portrait choices are backed by authenticated accounts and PostgreSQL rather than browser-only storage so everything stays in sync across phones and laptops.
- **Keep the passport the sole focus**: The flight log list and "all time" badge were removed from the passport tab so the booklet itself owns the screen, ending on a final page reading *"where to next? — life is short. book that flight."*
- **Interactive five-paper opening**: Every fresh visit or page refresh begins with five swipeable travel papers hiding the H2B33 passport—a topographic map (*"where to next??"*), luggage tag, a *"postcard from Htoo"* featuring custom Starry Night Golden Gate artwork, a personalized packing list (*"room for snacks to bring back"*, *"heated eye patches"*, *"face wash (don't forget this time)"*), and a boarding pass stamped with cat paw prints.
- **Smooth opening ergonomics**: The remaining-paper counter was removed in favor of a simpler *"try swiping the papers away"* prompt. On desktop web, the mouse-drag threshold was lowered to 18 px so a short nudge clears each paper without dragging to the screen edge, while touch swipes keep their natural threshold. The opening is also skipped once right after signing up so new users land straight in onboarding without replaying the stack.
- **Consistent notebook look & refined 3D buttons**: The dotted notebook background was extended across mobile top and bottom safe-area edges to eliminate visible seams, button light reflections were toned down to preserve a subtle 3D feel without glare, header alignment on Settings was tightened, and the app was branded **Skypass** with a matching custom preview image.
- **Mobile form polish & past-flight guardrail**: The airport search popup was fixed to stay above the mobile on-screen keyboard. Logging future flights disables submission and shows a friendly reminder: *"let's not get too excited 😉 you can only add past flights in your passport."*
- **Default illustrated portrait with user control**: A custom illustrated portrait serves as the default passport photo, with Settings controls to upload a private replacement, clear the photo, or restore the default.

---

## Technical Details

### Monorepo Structure

This project is a `pnpm` workspace organized into runnable artifacts and shared libraries:

```text
artifacts/
  claude-design/          # React + Vite mobile-first web app (served at /)
    app/src/
      pages/              # Welcome, Auth, Onboarding, PassportPage, FlightEditor, Stats, Settings
      components/         # LaunchIntro, OpeningGate, Passport, PassportCover, FlightForm, stamps, pickers, UI
      lib/                # Routing/opening entry helpers and pending onboarding state
    index.html            # Original self-contained design reference board
  api-server/             # Express 5 REST API (served at /api)
    src/routes/           # passport.ts, profilePhoto.ts, health.ts
    src/data/             # Bundled airports.json & countries.json reference data
lib/
  db/                     # Drizzle ORM schema (passportProfiles, passportFlights) & DB client
  api-spec/               # OpenAPI 3 specification & Orval codegen config
  api-client-react/       # Generated React Query hooks & typed fetch client
  api-zod/                # Generated Zod validators
scripts/                  # Geography importer & design reference extraction scripts
```

### Stack

- **Frontend**: React, TypeScript, Vite, Wouter, TanStack React Query, Clerk (`@clerk/react`)
- **Backend**: Node.js, Express 5, TypeScript, Pino logging, Clerk (`@clerk/express`), Sharp
- **Database**: PostgreSQL with Drizzle ORM (`lib/db/src/schema/passport.ts`)
- **API Contract**: OpenAPI-first (`lib/api-spec/openapi.yaml`) with generated client hooks (`@workspace/api-client-react`) and Zod schemas (`@workspace/api-zod`)
- **Media Storage**: Private user-uploaded portraits are processed with Sharp and stored in Object Storage (App Storage), scoped strictly to the authenticated Clerk user.

### Geography & Travel Calculations

- **Bundled reference data**: ~9,000 IATA airports (from [OurAirports](https://ourairports.com/data/), public domain) and ~250 countries/territories (from [mledoze/countries](https://github.com/mledoze/countries), ODbL-1.0), so flight logging works without paid or rate-limited external flight APIs.
- **Stamps & countries**: Each arrival outside the user's home country earns a country stamp; departing home adds a small departure stamp. Distinct countries exclude home; distinct cities count unique endpoint cities; yearly new countries exclude destinations visited in prior years.
- **Distance & air time**: Distance uses approximate great-circle calculations between airport coordinates; estimated air time uses `distance / 800 km/h + 30 minutes` per flight.
- **Dates**: Flight arrival dates are stored as calendar strings (`YYYY-MM-DD`) rather than timezone-shifted timestamps.

### Development Commands

```bash
# Typecheck all workspace packages
pnpm run typecheck

# Push Drizzle schema changes to the development database
pnpm --filter @workspace/db run push

# Regenerate typed React Query hooks and Zod validators from OpenAPI
pnpm --filter @workspace/api-spec run codegen

# Run opening-route unit tests
node --test artifacts/claude-design/app/src/lib/openingEntry.test.mjs

# Run travel calculation unit tests
pnpm --filter @workspace/api-server exec esbuild src/lib/travel.test.ts --bundle --platform=node --format=esm --outfile=../../generated-artifacts/travel.test.mjs
node --test generated-artifacts/travel.test.mjs

# Refresh bundled airport and country reference data
python scripts/import-passport-geography.py
```

### Running Locally on Replit

- **Web App**: `artifacts/claude-design: web` (`pnpm --filter @workspace/claude-design run dev`)
- **API Server**: `artifacts/api-server: API Server` (`pnpm --filter @workspace/api-server run dev`)
