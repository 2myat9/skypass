import assert from "node:assert/strict";
import test from "node:test";
import {
  airportByCode, countries, calculateStats, distanceKm, enrichFlight,
  normalizeFlight, normalizeYear, preview,
} from "./travel";

const f = (id: string, from: string, to: string, date: string) => enrichFlight({ id, from, to, date });

test("world reference has major airports, country codes and usable coordinates", () => {
  assert.ok(countries.length >= 240);
  for (const code of ["BKK", "HND", "SIN", "JFK", "LHR", "CDG", "TPE", "KUL", "RGN", "SGN", "KTI", "IST", "SAI"]) {
    const a = airportByCode.get(code)!;
    assert.ok(a, code);
    assert.ok(countries.some(c => c.code === a.countryCode));
    assert.ok(Math.abs(a.latitude) <= 90 && Math.abs(a.longitude) <= 180);
  }
  assert.match(airportByCode.get("KTI")!.name, /Techo/);
});

test("distance is symmetric and Bangkok to Tokyo is approximately 4,600 km", () => {
  const a = airportByCode.get("BKK")!;
  const b = airportByCode.get("HND")!;
  assert.ok(distanceKm(a, b) > 4500 && distanceKm(a, b) < 4700);
  assert.equal(distanceKm(a, b), distanceKm(b, a));
  assert.equal(distanceKm(a, a), 0);
  assert.ok(preview("BKK", "HND").durationMinutes > 300);
});

test("flight inputs reject invalid airports, identical routes, impossible and future dates", () => {
  assert.deepEqual(normalizeFlight({ from: "bkk", to: "hnd", date: "2024-02-29" }),
    { from: "BKK", to: "HND", date: "2024-02-29" });
  for (const input of [
    { from: "BKK", to: "BKK", date: "2024-01-01" },
    { from: "???", to: "BKK", date: "2024-01-01" },
    { from: "BKK", to: "HND", date: "2025-02-29" },
    { from: "BKK", to: "HND", date: "2024-04-31" },
    { from: "BKK", to: "HND", date: "2099-01-01" },
  ]) assert.throws(() => normalizeFlight(input));
  assert.equal(normalizeYear(undefined), "all");
  assert.equal(normalizeYear("2024"), "2024");
  assert.throws(() => normalizeYear("NaN"));
});

test("empty passport is real zero data with complete monthly rows", () => {
  const stats = calculateStats([], "TH", "all");
  assert.equal(stats.flights, 0);
  assert.equal(stats.countries, 0);
  assert.equal(stats.earthLaps, 0);
  assert.equal(stats.longestFlight, null);
  assert.equal(stats.busiestMonth, null);
  assert.equal(stats.monthly.length, 12);
  assert.deepEqual(stats.years, []);
});

test("arrivals count home correctly and yearly new countries respect earlier history", () => {
  const flights = [
    f("1", "BKK", "HND", "2024-12-01"),
    f("2", "HND", "BKK", "2024-12-15"),
    f("3", "BKK", "HND", "2025-01-12"),
    f("4", "HND", "SIN", "2025-01-15"),
    f("5", "SIN", "BKK", "2025-03-01"),
  ];
  const all = calculateStats(flights, "TH", "all");
  assert.equal(all.flights, 5);
  assert.equal(all.countries, 2);
  assert.deepEqual(all.countryCodes, ["JP", "SG"]);
  assert.equal(all.cities, 3);
  assert.equal(all.continents, 1);
  assert.equal(all.routes.find(r => r.from === "BKK" && r.to === "HND")?.count, 2);
  assert.equal(all.totalDistanceKm, flights.reduce((n, f) => n + f.distanceKm, 0));
  const year = calculateStats(flights, "TH", "2025");
  assert.equal(year.flights, 3);
  assert.equal(year.countries, 2);
  assert.equal(year.newCountries, 1);
  assert.equal(year.busiestMonth, 1);
  assert.equal(year.monthly[0].flights, 2);
  assert.equal(year.monthly[2].flights, 1);
  assert.deepEqual(year.years, [2025, 2024]);
  // Changing home immediately recomputes the visited-country set.
  assert.deepEqual(calculateStats(flights, "JP", "all").countryCodes, ["SG", "TH"]);
});

test("transcontinental routes produce continents, longest flight and correctly grouped cities", () => {
  const flights = [f("1", "BKK", "CDG", "2025-01-01"), f("2", "CDG", "JFK", "2025-02-01")];
  const stats = calculateStats(flights, "TH", "2025");
  assert.equal(stats.continents, 2);
  assert.equal(stats.countries, 2);
  assert.ok(stats.longestFlight);
  assert.equal(stats.longestFlight.distanceKm, Math.max(...flights.map(f => f.distanceKm)));
});
