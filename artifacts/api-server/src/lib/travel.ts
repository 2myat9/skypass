import airportsData from "../data/airports.json";
import countriesData from "../data/countries.json";

export const airports = airportsData;
export const countries = countriesData;
export const airportByCode = new Map(airports.map(a => [a.code, a]));
export const countryByCode = new Map(countries.map(c => [c.code, c]));

export type FlightRecord = { id: string; from: string; to: string; date: string };
export type FullFlight = ReturnType<typeof enrichFlight>;

export function distanceKm(from: { latitude: number; longitude: number }, to: { latitude: number; longitude: number }) {
  const radians = (n: number) => n * Math.PI / 180;
  const dLat = radians(to.latitude - from.latitude);
  const dLon = radians(to.longitude - from.longitude);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return Math.round(6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a))));
}

export function preview(fromCode: string, toCode: string) {
  const fromAirport = airportByCode.get(fromCode);
  const toAirport = airportByCode.get(toCode);
  if (!fromAirport || !toAirport) throw new TravelInputError("Choose valid departure and arrival airports.");
  if (fromCode === toCode) throw new TravelInputError("Departure and arrival airports must be different.");
  const km = distanceKm(fromAirport, toAirport);
  return { fromAirport, toAirport, distanceKm: km, durationMinutes: Math.round(km / 800 * 60 + 30) };
}

export class TravelInputError extends Error {}

export function normalizeFlight(input: { from: string; to: string; date: string }) {
  const from = input.from.trim().toUpperCase();
  const to = input.to.trim().toUpperCase();
  preview(from, to);
  const parsedDate = new Date(`${input.date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !Number.isFinite(parsedDate.getTime())
      || parsedDate.toISOString().slice(0, 10) !== input.date || input.date < "1900-01-01") {
    throw new TravelInputError("Enter a valid arrival date.");
  }
  // An arrival may already be 'tomorrow' in the traveller's local time zone.
  const latestLocalToday = new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (input.date > latestLocalToday) throw new TravelInputError("Only log flights you have already taken.");
  return { from, to, date: input.date };
}

export function normalizeYear(value: unknown) {
  if (value === undefined || value === "all") return "all";
  if (typeof value !== "string" || !/^\d{4}$/.test(value) || Number(value) < 1900 || Number(value) > 2200) {
    throw new TravelInputError("Choose a valid year or all time.");
  }
  return value;
}

export function enrichFlight(flight: FlightRecord) {
  return { id: flight.id, from: flight.from, to: flight.to, date: flight.date, ...preview(flight.from, flight.to) };
}

export function calculateStats(allFlights: FullFlight[], homeCountry: string | null, year: string) {
  const selected = year === "all" ? allFlights : allFlights.filter(f => f.date.startsWith(year));
  const foreign = selected.filter(f => f.toAirport.countryCode !== homeCountry);
  const countryCodes = [...new Set(foreign.map(f => f.toAirport.countryCode))].sort();
  const firstArrivals = new Map<string, string>();
  for (const f of allFlights) {
    const code = f.toAirport.countryCode;
    if (code === homeCountry) continue;
    const old = firstArrivals.get(code);
    if (!old || f.date < old) firstArrivals.set(code, f.date);
  }
  const totalDistanceKm = selected.reduce((total, f) => total + f.distanceKm, 0);
  const monthly = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    flights: selected.filter(f => Number(f.date.slice(5, 7)) === i + 1).length,
    distanceKm: selected.filter(f => Number(f.date.slice(5, 7)) === i + 1).reduce((n, f) => n + f.distanceKm, 0),
  }));
  const routeMap = new Map<string, { from: string; to: string; count: number; distanceKm: number }>();
  for (const f of selected) {
    const key = `${f.from}-${f.to}`;
    const row = routeMap.get(key) ?? { from: f.from, to: f.to, count: 0, distanceKm: f.distanceKm };
    row.count++;
    routeMap.set(key, row);
  }
  const longestFlight = [...selected].sort((a, b) => b.distanceKm - a.distanceKm)[0] ?? null;
  return {
    year,
    years: [...new Set(allFlights.map(f => Number(f.date.slice(0, 4))))].sort((a, b) => b - a),
    totalDistanceKm,
    flights: selected.length,
    countries: countryCodes.length,
    countryCodes,
    newCountries: year === "all" ? countryCodes.length
      : [...firstArrivals.values()].filter(date => date.startsWith(year)).length,
    cities: new Set(selected.flatMap(f => [f.fromAirport, f.toAirport])
      .map(a => `${a.countryCode}:${a.city.toLocaleLowerCase()}`)).size,
    continents: new Set(countryCodes.map(code => countryByCode.get(code)?.continent).filter(Boolean)).size,
    durationMinutes: selected.reduce((total, f) => total + f.durationMinutes, 0),
    earthLaps: Math.round(totalDistanceKm / 40075 * 100) / 100,
    distanceToMoonPercent: Math.round(totalDistanceKm / 384400 * 10000) / 100,
    monthly,
    routes: [...routeMap.values()].sort((a, b) => b.count - a.count || a.from.localeCompare(b.from)),
    longestFlight,
    busiestMonth: selected.length ? [...monthly].sort((a, b) => b.flights - a.flights)[0].month : null,
  };
}
