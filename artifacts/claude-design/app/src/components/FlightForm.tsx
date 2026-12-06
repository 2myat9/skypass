import { useId, useState } from "react";
import { usePreviewFlight, getPreviewFlightQueryKey, type Airport, type Flight, type FlightInput } from "@workspace/api-client-react";
import { AirportSheet } from "./pickers";
import { Candy, MacWindow, Skel } from "./ui";
import { ArrowRight, CalendarIcon, ChevronDown, Plane, SwapIcon } from "./icons";
import { fmtDuration, fmtKm, todayYmd } from "../lib/format";

export function FlightForm({ initial, submitLabel, busy, error, onSubmit, homeCode }: { initial?: Flight | null; submitLabel: string; busy?: boolean; error?: string | null; onSubmit: (v: FlightInput) => void; homeCode?: string | null }) {
  const [from, setFrom] = useState<Airport | null>(initial?.fromAirport ?? null);
  const [to, setTo] = useState<Airport | null>(initial?.toAirport ?? null);
  const [date, setDate] = useState(initial?.date?.slice(0, 10) ?? todayYmd());
  const [picking, setPicking] = useState<"from" | "to" | null>(null);
  const futureDateHintId = useId();
  const today = todayYmd();
  const isFutureDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && date > today;
  const params = { from: from?.code ?? "", to: to?.code ?? "" };
  const ready = !!from && !!to && from.code !== to.code;
  const prev = usePreviewFlight(params, { query: { enabled: ready, queryKey: getPreviewFlightQueryKey(params), staleTime: Infinity } });
  const valid = ready && /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= "1900-01-01" && date <= today;

  const box = (side: "from" | "to", a: Airport | null) => (
    <button type="button" className={"field-box" + (picking === side ? " active" : "")} onClick={() => setPicking(side)} data-testid={"button-pick-" + side}>
      <span className={"code-chip " + (a ? side : "empty")}>{a ? a.code : "———"}</span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 17, fontWeight: 500, color: a ? "var(--ink)" : "#8a7f6c", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a ? a.city.toLowerCase() : side === "from" ? "where from?" : "where to?"}</span>
        {a && <span style={{ fontSize: 12, color: "var(--muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.country.toLowerCase()}{a.countryCode === homeCode ? " · home" : ""}</span>}
      </span>
      <ChevronDown />
    </button>
  );

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (valid && from && to) onSubmit({ from: from.code, to: to.code, date }); }} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span className="field-label">from</span>
        {box("from", from)}
      </div>
      <div style={{ display: "flex", justifyContent: "center", margin: "-8px 0 -10px" }}>
        <button type="button" aria-label="swap airports" onClick={() => { setFrom(to); setTo(from); }} className="candy candy-silver round-btn" style={{ width: 40, height: 40 }} data-testid="button-swap"><span aria-hidden="true" className="candy-shine" /><SwapIcon size={16} /></button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span className="field-label">to</span>
        {box("to", to)}
      </div>
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span className="field-label">landed on</span>
        <span className="field-box" style={{ cursor: "text" }}>
          <CalendarIcon />
          <input type="date" value={date} min="1900-01-01" max={today} onChange={(e) => setDate(e.target.value)} aria-invalid={isFutureDate || undefined} aria-describedby={isFutureDate ? futureDateHintId : undefined} required data-testid="input-date" />
        </span>
        <span style={{ fontSize: 12, color: "var(--muted)" }}>use the arrival date — that's the day on the stamp.</span>
      </label>

      {from && to && from.code === to.code && <span className="err-text">pick two different airports.</span>}
      {ready && (
        <MacWindow title="flight_estimate">
          <div style={{ padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: "var(--blue)" }}><Plane size={22} /></span>
            {prev.isLoading ? <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}><Skel h={16} w="60%" /><Skel h={12} w="40%" /></div>
              : prev.isError ? <span className="err-text" style={{ flex: 1 }}>couldn't estimate this route. <button type="button" className="text-link" style={{ minHeight: 0, padding: 0 }} onClick={() => prev.refetch()}>retry</button></span>
              : prev.data ? (
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 16, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>{from.code} <ArrowRight size={14} /> {to.code}</span>
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>≈ {fmtKm(prev.data.distanceKm)} km · {fmtDuration(prev.data.durationMinutes)} in the air</span>
                  <span style={{ fontSize: 11, color: "var(--muted-2)", fontFamily: "var(--mono)", letterSpacing: 0 }}>estimates · great-circle distance</span>
                </div>
              ) : null}
          </div>
        </MacWindow>
      )}
      {error && <span className="err-text" role="alert">{error}</span>}
      <Candy type="submit" disabled={!valid || busy} data-testid="button-submit-flight">{busy ? "stamping…" : submitLabel}</Candy>
      {isFutureDate && <p id={futureDateHintId} role="status" data-testid="text-future-flight-hint" style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: "var(--muted)", textAlign: "center" }}>let's not get too excited 😉 you can only add past flights in your passport</p>}
      {picking && <AirportSheet title={picking === "from" ? "departing_from" : "arriving_at"} exclude={picking === "from" ? to?.code : from?.code} onClose={() => setPicking(null)} onPick={(a) => { if (picking === "from") setFrom(a); else setTo(a); setPicking(null); }} />}
    </form>
  );
}
