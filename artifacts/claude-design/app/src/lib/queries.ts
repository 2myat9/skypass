import { useCallback, useMemo } from "react";
import { useAuth } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetProfile, getGetProfileQueryKey,
  useListFlights, getListFlightsQueryKey,
  useGetTravelStats, getGetTravelStatsQueryKey,
  useListCountries, getListCountriesQueryKey,
  type Country, type Flight,
} from "@workspace/api-client-react";

const LIVE = { refetchInterval: 30_000, refetchOnWindowFocus: true } as const;

function useReady() { const { isLoaded, isSignedIn } = useAuth(); return !!(isLoaded && isSignedIn); }

export function useProfile() {
  const ready = useReady();
  return useGetProfile({ query: { enabled: ready, queryKey: getGetProfileQueryKey(), ...LIVE } });
}
export function useFlights(year: string = "all") {
  const ready = useReady();
  return useListFlights({ year }, { query: { enabled: ready, queryKey: getListFlightsQueryKey({ year }), ...LIVE } });
}
export function useStats(year: string = "all") {
  const ready = useReady();
  return useGetTravelStats({ year }, { query: { enabled: ready, queryKey: getGetTravelStatsQueryKey({ year }), ...LIVE } });
}
export function useCountries() {
  const ready = useReady();
  return useListCountries({ query: { enabled: ready, queryKey: getListCountriesQueryKey(), staleTime: Infinity } });
}
export function useCountryMap() {
  const q = useCountries();
  const map = useMemo(() => { const m = new Map<string, Country>(); (q.data ?? []).forEach((c) => m.set(c.code, c)); return m; }, [q.data]);
  return { ...q, map };
}
export function useInvalidatePassport() {
  const qc = useQueryClient();
  return useCallback(() => Promise.all([
    qc.invalidateQueries({ queryKey: getGetProfileQueryKey() }),
    qc.invalidateQueries({ queryKey: getListFlightsQueryKey() }),
    qc.invalidateQueries({ queryKey: getGetTravelStatsQueryKey() }),
  ]), [qc]);
}
export function sortFlights(f: Flight[] | undefined) {
  return [...(f ?? [])].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}
export function errMsg(e: unknown) {
  if (!e) return "something went wrong";
  const anyE = e as { data?: { error?: string; message?: string }; message?: string };
  return anyE.data?.error || anyE.data?.message || anyE.message || "something went wrong";
}
