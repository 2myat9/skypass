import { useEffect, useMemo, useRef, useState } from "react";
import type { TravelStats } from "@workspace/api-client-react";
import { BottomNav, Candy, ErrorState, MacWindow, Skel, RoundLink } from "../components/ui";
import { ArrowRight, CheckIcon, ChevronDown, GearIcon, Plane } from "../components/icons";
import { useStats } from "../lib/queries";
import { fmtDate, fmtDuration, fmtKm, MONTHS_LONG, monShort } from "../lib/format";

function Odometer({ value }: { value: number }) {
  const digits = String(Math.round(value)).padStart(6, "0").split("");
  return (
    <div aria-label={fmtKm(value) + " kilometres"} role="img" style={{ display: "flex", gap: 4, justifyContent: "center" }}>
      {digits.map((d, i) => (
        <span key={i} aria-hidden="true" style={{ width: "clamp(34px, 11vw, 44px)", height: 60, borderRadius: 8, overflow: "hidden", position: "relative", backgroundImage: "linear-gradient(#2b251d, #1b1712 45%, #2b251d)", border: "1px solid #0e0c0a", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 3px 8px rgba(60,40,10,0.2)" }}>
          <span style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", flexDirection: "column", transform: "translateY(" + -Number(d) * 60 + "px)", transition: "transform 1.1s cubic-bezier(.2,.8,.2,1) " + i * 0.06 + "s" }}>
            {Array.from({ length: 10 }).map((_, n) => <span key={n} style={{ height: 60, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono)", fontSize: 30, fontWeight: 500, color: "#f3ebdb", letterSpacing: 0 }}>{n}</span>)}
          </span>
          <span style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, backgroundColor: "rgba(0,0,0,0.6)" }} />
        </span>
      ))}
    </div>
  );
}

function facts(s: TravelStats): string[][] {
  const out: string[][] = [];
  if (s.distanceToMoonPercent > 0) out.push(["that's ", s.distanceToMoonPercent.toFixed(1) + "%", " of the way to the moon."]);
  if (s.earthLaps > 0) out.push(["you've lapped the earth ", s.earthLaps.toFixed(2) + "×", "."]);
  if (s.durationMinutes > 0) out.push(["roughly ", fmtDuration(s.durationMinutes).replace("≈ ", ""), " spent in the air."]);
  if (s.busiestMonth) out.push(["busiest month: ", MONTHS_LONG[s.busiestMonth - 1], "."]);
  if (s.newCountries > 0 && s.year !== "all") out.push(["", String(s.newCountries) + " new", " countr" + (s.newCountries === 1 ? "y" : "ies") + " this year."]);
  return out;
}

function YearPicker({ years, value, onChange }: { years: number[]; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const c = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }; document.addEventListener("mousedown", c); window.addEventListener("keydown", k); return () => { document.removeEventListener("mousedown", c); window.removeEventListener("keydown", k); }; }, [open]);
  const opts = ["all", ...years.slice().sort((a, b) => b - a).map(String)];
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="chip" style={{ height: 32, gap: 4, cursor: "pointer", fontSize: 12 }} data-testid="button-year-picker">{value === "all" ? "all time" : value}<ChevronDown size={14} /></button>
      {open && (
        <div role="listbox" aria-label="year" style={{ position: "absolute", right: 0, top: 38, zIndex: 50, minWidth: 140, padding: 4, borderRadius: 12, backgroundColor: "var(--card)", border: "1px solid rgba(27,23,18,0.2)", boxShadow: "0 12px 28px rgba(60,40,10,0.18)", animation: "sheetIn .2s both" }}>
          {opts.map((o) => (
            <button key={o} type="button" role="option" aria-selected={o === value} className="option-row" style={{ minHeight: 40, padding: "8px 10px", borderRadius: 8, borderBottom: 0, fontSize: 15, justifyContent: "space-between" }} onClick={() => { onChange(o); setOpen(false); }} data-testid={"option-year-" + o}>
              {o === "all" ? "all time" : o}{o === value && <CheckIcon size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Stats() {
  const [year, setYear] = useState("all");
  const [showAllRoutes, setShowAllRoutes] = useState(false);
  const allQ = useStats("all");
  const q = useStats(year);
  const s = q.data;
  const [fi, setFi] = useState(0);
  const fx = useMemo(() => (s ? facts(s) : []), [s]);
  useEffect(() => { setFi(0); if (fx.length < 2) return; const t = setInterval(() => setFi((i) => (i + 1) % fx.length), 4200); return () => clearInterval(t); }, [fx.length]);
  const years = allQ.data?.years ?? s?.years ?? [];
  const maxM = Math.max(1, ...(s?.monthly ?? []).map((m) => m.flights));
  const monthly = Array.from({ length: 12 }, (_, i) => s?.monthly.find((m) => m.month === i + 1)?.flights ?? 0);

  return (
    <>
      <main className="screen with-nav screen-enter" style={{ gap: 16, paddingTop: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 13, color: "var(--muted)" }}>by the numbers —</span>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 500, lineHeight: 1.05, letterSpacing: "-0.035em" }}>{year === "all" ? "all my miles" : "my " + year}</h1>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}><YearPicker years={years} value={year} onChange={setYear} /><RoundLink href="/settings" label="settings"><GearIcon /></RoundLink></div>
        </div>
        {q.isLoading ? <><Skel h={150} r={10} /><Skel h={130} /><Skel h={160} /></>
          : q.isError || !s ? <ErrorState onRetry={() => q.refetch()} />
          : s.flights === 0 ? (
            <MacWindow title="odometer.app">
              <div style={{ padding: "26px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
                <Odometer value={0} />
                <span style={{ fontSize: 20, fontWeight: 500 }}>{year === "all" ? "the meter hasn't moved yet." : "no flights in " + year + "."}</span>
                <span style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.5 }}>log a flight and watch the numbers roll.</span>
              </div>
            </MacWindow>
          ) : (
            <>
              <MacWindow title="odometer.app">
                <div style={{ padding: "18px 12px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <Odometer value={s.totalDistanceKm} />
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>kilometres flown · estimated</span>
                  <div aria-live="polite" style={{ height: 24, overflow: "hidden", textAlign: "center", fontSize: 15, width: "100%" }}>
                    {fx[fi] && <div key={fi + year} className="fact">{fx[fi][0]}<span className="mark">{fx[fi][1]}</span>{fx[fi][2]}</div>}
                  </div>
                </div>
              </MacWindow>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                {[[s.countries, "countries", "home not counted"], [s.cities, "cities", "travelled through"], [s.continents, "continents", "of 7"], [s.flights, "flights", fmtDuration(s.durationMinutes) + " aloft"]].map(([v, l, sub]) => (
                  <div key={l as string} className="tile" style={{ padding: "12px 14px" }}><span className="v" style={{ fontSize: 28 }} data-testid={"text-stat-" + l}>{v}</span><span style={{ fontSize: 14, fontWeight: 500 }}>{l}</span><span className="l">{sub}</span></div>
                ))}
              </div>
              {s.longestFlight && (
                <div className="card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <span className="field-label">longest hop</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 600 }}>{s.longestFlight.from}<span style={{ flex: 1, borderTop: "1.5px dashed rgba(27,23,18,0.35)", position: "relative", minWidth: 20 }}><Plane size={16} style={{ position: "absolute", left: "50%", top: -9, transform: "translateX(-50%) rotate(45deg)", color: "var(--blue)" }} /></span>{s.longestFlight.to}</div>
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>{s.longestFlight.fromAirport.city.toLowerCase()} → {s.longestFlight.toAirport.city.toLowerCase()} · ≈{fmtKm(s.longestFlight.distanceKm)} km · {fmtDuration(s.longestFlight.durationMinutes)} · {fmtDate(s.longestFlight.date)}</span>
                </div>
              )}
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="field-label">flights by month{year === "all" ? " · all years" : ""}</span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(12, minmax(0, 1fr))", gap: 4, alignItems: "end", height: 96 }}>
                  {monthly.map((n, i) => (
                    <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, height: "100%", justifyContent: "flex-end" }} title={MONTHS_LONG[i] + ": " + n}>
                      {n > 0 && <span style={{ fontSize: 10, fontFamily: "var(--mono)", color: "var(--muted)", letterSpacing: 0 }}>{n}</span>}
                      <div className="bar-grow" style={{ width: "100%", height: n ? (n / maxM) * 64 + 4 : 3, borderRadius: 4, border: n ? "1px solid #221898" : 0, backgroundImage: n ? "linear-gradient(#d6e7ff, #a2c7ff 55%, #99cbf8)" : "none", backgroundColor: n ? undefined : "rgba(27,23,18,0.12)", animationDelay: i * 0.03 + "s" }} />
                    </div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(12, minmax(0, 1fr))", gap: 4 }}>{monthly.map((_, i) => <span key={i} style={{ fontSize: 9, textAlign: "center", color: "var(--muted)" }}>{monShort(i + 1)[0]}</span>)}</div>
              </div>
              <MacWindow title={"routes_" + s.routes.length}>
                {s.routes.slice(0, showAllRoutes ? undefined : 10).map((r) => (
                  <div key={r.from + r.to} className="log-row" style={{ cursor: "default", gridTemplateColumns: "minmax(0,1fr) auto auto" }}>
                    <span className="route"><span>{r.from}</span><ArrowRight size={13} /><span>{r.to}</span></span>
                    <span className="mono">≈{fmtKm(r.distanceKm)} km</span>
                    <span style={{ fontSize: 13, fontWeight: 600, minWidth: 28, textAlign: "right" }}>×{r.count}</span>
                  </div>
                ))}
              </MacWindow>
              {s.routes.length > 10 && <button type="button" className="text-link" onClick={() => setShowAllRoutes(v => !v)}>
                {showAllRoutes ? "show top routes" : `show all ${s.routes.length} routes`}
              </button>}
              <p style={{ margin: 0, fontSize: 12, color: "var(--muted-2)", lineHeight: 1.5 }}>distances are great-circle estimates; air time assumes typical cruise speeds.</p>
            </>
          )}
        {q.isError && <Candy variant="silver" className="md" onClick={() => setYear("all")}>back to all time</Candy>}
      </main>
      <BottomNav />
    </>
  );
}
