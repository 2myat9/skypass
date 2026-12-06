import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { and, desc, eq } from "drizzle-orm";
import { db, passportFlights, passportProfiles } from "@workspace/db";
import {
  CreateFlightBody, CreateFlightResponse, DeleteFlightParams, GetProfileResponse,
  GetTravelStatsQueryParams, GetTravelStatsResponse, ListCountriesResponse,
  ListFlightsQueryParams, ListFlightsResponse, PreviewFlightQueryParams,
  PreviewFlightResponse, SearchAirportsQueryParams, SearchAirportsResponse,
  UpdateFlightBody, UpdateFlightParams, UpdateFlightResponse,
  UpdateProfileBody, UpdateProfileResponse,
} from "@workspace/api-zod";
import {
  airports, countries, countryByCode, preview, normalizeFlight,
  normalizeYear, enrichFlight, calculateStats, TravelInputError,
} from "../lib/travel";
import profilePhotoRouter from "./profilePhoto";
import { ownedPhotoPath, photoFile } from "../lib/profilePhotoStorage";

const router: IRouter = Router();

// Reference data is public. Personal data below is always authenticated and owner-scoped.
router.get("/countries", (_req, res) => {
  res.set("Cache-Control", "public, max-age=86400");
  res.json(ListCountriesResponse.parse(countries));
});

const normalizeSearch = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const airportSearchRows = airports.map(airport => ({
  airport,
  code: airport.code.toLowerCase(),
  text: normalizeSearch(`${airport.code} ${airport.city} ${airport.name} ${airport.country}`),
}));
const popular = ["BKK", "DMK", "HND", "NRT", "SIN", "ICN", "HKG", "TPE", "KUL", "SGN", "HAN", "LHR", "CDG", "JFK", "LAX", "SYD"];

router.get("/airports", (req, res) => {
  const parsed = SearchAirportsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Search must be less than 100 characters." }); return; }
  const q = normalizeSearch(parsed.data.q?.trim() ?? "");
  const rows = q
    ? airportSearchRows.filter(row => q.split(/\s+/).every(token => row.text.includes(token)))
      .sort((a, b) => Number(b.code === q) - Number(a.code === q)
        || Number(b.code.startsWith(q)) - Number(a.code.startsWith(q))
        || Number(popular.includes(b.airport.code)) - Number(popular.includes(a.airport.code))
        || a.airport.city.localeCompare(b.airport.city)).slice(0, 40).map(r => r.airport)
    : popular.map(code => airports.find(a => a.code === code)!).filter(Boolean);
  res.json(SearchAirportsResponse.parse(rows));
});

router.get("/flight-preview", (req, res) => {
  const parsed = PreviewFlightQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Choose two airports." }); return; }
  res.json(PreviewFlightResponse.parse(preview(parsed.data.from.toUpperCase(), parsed.data.to.toUpperCase())));
});

router.use((req, res, next) => {
  const auth = getAuth(req);
  if (!auth.userId) { res.status(401).json({ error: "Sign in to open your passport." }); return; }
  res.locals.userId = auth.userId;
  res.set("Cache-Control", "private, no-store");
  next();
});

async function ensureProfile(userId: string) {
  await db.insert(passportProfiles).values({ userId }).onConflictDoNothing();
  const [profile] = await db.select().from(passportProfiles).where(eq(passportProfiles.userId, userId));
  return profile;
}

router.use(profilePhotoRouter);

router.get("/profile", async (_req, res): Promise<void> => {
  const profile = await ensureProfile(res.locals.userId);
  res.json(GetProfileResponse.parse(profile));
});

router.patch("/profile", async (req, res): Promise<void> => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Check your name and home country." }); return; }
  const data = parsed.data;
  if (data.name !== undefined) {
    data.name = data.name.trim();
    if (!data.name) { res.status(400).json({ error: "Your name cannot be blank." }); return; }
  }
  if (data.homeCountry !== undefined) {
    data.homeCountry = data.homeCountry.toUpperCase();
    if (!countryByCode.has(data.homeCountry)) { res.status(400).json({ error: "Choose a valid home country." }); return; }
  }
  const existing = await ensureProfile(res.locals.userId);
  if (data.onboardingComplete && !(data.homeCountry ?? existing.homeCountry)) {
    res.status(400).json({ error: "Choose your home country first." }); return;
  }
  const [profile] = await db.update(passportProfiles).set({ ...data, updatedAt: new Date() })
    .where(eq(passportProfiles.userId, res.locals.userId)).returning();
  if (data.photoPath !== undefined && ownedPhotoPath(existing.photoPath, res.locals.userId)) {
    await photoFile(existing.photoPath).delete({ ignoreNotFound: true }).catch(err => req.log.warn({ err }, "Unable to clean up removed portrait"));
  }
  res.json(UpdateProfileResponse.parse(profile));
});

router.get("/flights", async (req, res): Promise<void> => {
  const parsed = ListFlightsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid flight filter." }); return; }
  const year = normalizeYear(parsed.data.year);
  const rows = await db.select().from(passportFlights)
    .where(eq(passportFlights.userId, res.locals.userId))
    .orderBy(desc(passportFlights.date), desc(passportFlights.createdAt));
  res.json(ListFlightsResponse.parse(rows.filter(f => year === "all" || f.date.startsWith(year)).map(enrichFlight)));
});

router.post("/flights", async (req, res): Promise<void> => {
  const parsed = CreateFlightBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Choose airports and a valid arrival date." }); return; }
  const values = normalizeFlight(parsed.data);
  await ensureProfile(res.locals.userId);
  const [flight] = await db.insert(passportFlights).values({ ...values, userId: res.locals.userId }).returning();
  res.status(201).json(CreateFlightResponse.parse(enrichFlight(flight)));
});

router.patch("/flights/:id", async (req, res): Promise<void> => {
  const params = UpdateFlightParams.safeParse(req.params);
  const body = UpdateFlightBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Check the flight details." }); return; }
  const values = normalizeFlight(body.data);
  const [flight] = await db.update(passportFlights).set({ ...values, updatedAt: new Date() })
    .where(and(eq(passportFlights.id, params.data.id), eq(passportFlights.userId, res.locals.userId))).returning();
  if (!flight) { res.status(404).json({ error: "That flight could not be found." }); return; }
  res.json(UpdateFlightResponse.parse(enrichFlight(flight)));
});

router.delete("/flights/:id", async (req, res): Promise<void> => {
  const params = DeleteFlightParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: "Invalid flight." }); return; }
  const [flight] = await db.delete(passportFlights)
    .where(and(eq(passportFlights.id, params.data.id), eq(passportFlights.userId, res.locals.userId))).returning();
  if (!flight) { res.status(404).json({ error: "That flight could not be found." }); return; }
  res.status(204).end();
});

router.get("/stats", async (req, res): Promise<void> => {
  const parsed = GetTravelStatsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid statistics filter." }); return; }
  const year = normalizeYear(parsed.data.year);
  const profile = await ensureProfile(res.locals.userId);
  const rows = await db.select().from(passportFlights)
    .where(eq(passportFlights.userId, res.locals.userId))
    .orderBy(desc(passportFlights.date), desc(passportFlights.createdAt));
  res.json(GetTravelStatsResponse.parse(calculateStats(rows.map(enrichFlight), profile.homeCountry, year)));
});

router.use((err: unknown, req: import("express").Request, res: import("express").Response, next: import("express").NextFunction) => {
  if (err instanceof TravelInputError) { res.status(400).json({ error: err.message }); return; }
  next(err);
});

export default router;
