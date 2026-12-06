import { useMemo } from "react";
import { useSearch } from "wouter";
import { BottomNav, ErrorState, RoundLink, Skel, Tile, Chip } from "../components/ui";
import { PassportBook } from "../components/Passport";
import { GearIcon } from "../components/icons";
import { sortFlights, useCountryMap, useFlights, useProfile, useStats } from "../lib/queries";
import { fmtK } from "../lib/format";

export default function PassportPage() {
  const profile = useProfile();
  const flightsQ = useFlights("all");
  const stats = useStats("all");
  const countries = useCountryMap();
  const search = useSearch();
  const newest = new URLSearchParams(search).get("new");
  const flights = useMemo(() => sortFlights(flightsQ.data), [flightsQ.data]);

  const loading = profile.isLoading || flightsQ.isLoading || stats.isLoading;
  const error = profile.isError || flightsQ.isError || stats.isError;
  return (
    <>
      <main className="screen with-nav screen-enter" style={{ gap: 16, paddingTop: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <span style={{ fontSize: 13, color: "var(--muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>hi {profile.data?.name ?? "there"} —</span>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 500, lineHeight: 1.05, letterSpacing: "-0.035em" }}>my passport</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Chip style={{ height: 28, alignSelf: "center" }}>all time</Chip><RoundLink href="/settings" label="settings"><GearIcon /></RoundLink></div>
        </div>
        <div className="tiles3">
          <Tile value={stats.data ? fmtK(stats.data.totalDistanceKm) : "—"} label="km flown" testId="text-km" />
          <Tile value={stats.data?.countries ?? "—"} label="countries" testId="text-countries" />
          <Tile value={stats.data?.flights ?? (flightsQ.data ? flights.length : "—")} label="flights" testId="text-flights" />
        </div>
        {loading ? <div style={{ display: "flex", justifyContent: "center" }}><Skel w={300} h={430} r={14} /></div>
          : error || !profile.data ? <ErrorState onRetry={() => { profile.refetch(); flightsQ.refetch(); stats.refetch(); }} />
          : <PassportBook profile={profile.data} flights={flights} stats={stats.data} homeName={profile.data.homeCountry ? countries.map.get(profile.data.homeCountry)?.name ?? profile.data.homeCountry : "not set"} newestId={newest} />}
      </main>
      <BottomNav />
    </>
  );
}
