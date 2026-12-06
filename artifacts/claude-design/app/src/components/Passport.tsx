import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "wouter";
import type { Flight, Profile, TravelStats } from "@workspace/api-client-react";
import { CoverGlobe, ChipMark } from "./PassportCover";
import { DepartedStamp, FittedStamp, type StampData } from "./stamps";
import { ChevronLeft, ChevronRight, Plane, PlusIcon } from "./icons";
import { fmtDate, fmtDots, rangeLabel, tiltFor } from "../lib/format";

type Entry = { kind: "arr"; s: StampData; flight: Flight } | { kind: "dep"; country: string; date: string; flight: Flight };
type PageData = { arrivals: Entry[]; departs: Entry[] };
const BGS = ["repeating-radial-gradient(circle at 90% 90%, rgba(14,124,134,0.045) 0 1px, rgba(0,0,0,0) 1px 8px)", "repeating-radial-gradient(circle at 10% 10%, rgba(208,54,90,0.045) 0 1px, rgba(0,0,0,0) 1px 8px)", "repeating-radial-gradient(circle at 80% -10%, rgba(42,89,209,0.05) 0 1px, rgba(0,0,0,0) 1px 8px)", "repeating-radial-gradient(circle at 20% 110%, rgba(107,69,201,0.05) 0 1px, rgba(0,0,0,0) 1px 8px)"];

export function buildPages(flights: Flight[], home: string | null): PageData[] {
  const pages: PageData[] = [];
  let cur: PageData = { arrivals: [], departs: [] };
  for (const f of flights) {
    const dep: Entry | null = home && f.fromAirport.countryCode === home && f.toAirport.countryCode !== home ? { kind: "dep", country: f.fromAirport.country, date: f.date, flight: f } : null;
    const arr: Entry | null = f.toAirport.countryCode !== home ? { kind: "arr", flight: f, s: { uid: f.id, code: f.toAirport.countryCode, country: f.toAirport.country, date: f.date, airport: f.toAirport } } : null;
    if (arr && cur.arrivals.length >= 2) { pages.push(cur); cur = { arrivals: [], departs: [] }; }
    if (dep && cur.departs.length >= 2) { pages.push(cur); cur = { arrivals: [], departs: [] }; }
    if (dep) cur.departs.push(dep);
    if (arr) cur.arrivals.push(arr);
  }
  if (cur.arrivals.length || cur.departs.length) pages.push(cur);
  return pages;
}

const lbl: CSSProperties = { fontSize: 9, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#6d6455" };
const mrzName = (s: string) => s.toUpperCase().replace(/[^A-Z]+/g, "<");

function useBookScale() {
  const [s, setS] = useState(1);
  useEffect(() => { const f = () => setS(Math.min(1, (Math.min(window.innerWidth, 440) - 36) / 322)); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  return s;
}

export function PassportBook({ profile, flights, stats, homeName, newestId }: { profile: Profile; flights: Flight[]; stats?: TravelStats; homeName: string; newestId?: string | null }) {
  const pages = useMemo(() => buildPages(flights, profile.homeCountry), [flights, profile.homeCountry]);
  const total = 2 + pages.length + 1; // cover, id, stamp pages, back page (always visible under)
  const flippable = total - 1;
  const [idx, setIdx] = useState(0);
  const scale = useBookScale();
  const touch = useRef<number | null>(null);
  const clamp = (n: number) => Math.max(0, Math.min(flippable, n));
  useEffect(() => { setIdx((i) => clamp(i)); }, [flippable]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (t && /INPUT|TEXTAREA/.test(t.tagName)) return; if (e.key === "ArrowRight") setIdx((i) => clamp(i + 1)); if (e.key === "ArrowLeft") setIdx((i) => clamp(i - 1)); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }); 
  const next = () => setIdx((i) => clamp(i + 1));
  const prev = () => setIdx((i) => clamp(i - 1));

  const sheets: ReactNode[] = [];
  sheets.push(
    <div style={{ position: "absolute", inset: 0, borderRadius: "6px 16px 16px 6px", backgroundColor: "#7b1e2b", border: "1px solid #4f0f18", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "46px 24px 30px", color: "#ebc97f" }}>
      <span lang="zh" style={{ fontFamily: "'Noto Serif JP', 'Hiragino Mincho ProN', 'Yu Mincho', serif", fontSize: 30, fontWeight: 600, letterSpacing: "0.32em", marginRight: "-0.32em", lineHeight: 1 }}>環球旅券</span>
      <CoverGlobe width={176} height={182} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: "0.24em", marginRight: "-0.24em", lineHeight: 1 }}>H2B33 PASSPORT</span>
        <ChipMark w={28} h={20} />
      </div>
    </div>
  );
  const stampsCount = flights.filter((f) => f.toAirport.countryCode !== profile.homeCountry).length;
  sheets.push(
    <div className="pp-page" style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(42,89,209,0.04) 0 1px, rgba(0,0,0,0) 1px 7px)", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "18px 22px 0", fontFamily: "var(--mono)", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#6d6455" }}><span>sky passport</span><span>type p</span></div>
      <div style={{ display: "flex", gap: 16, padding: "18px 22px 0" }}>
        <div style={{ flexShrink: 0, width: 96, height: 120, borderRadius: 6, backgroundImage: "linear-gradient(#dfe9fb, #c9d9f5)", border: "1px solid rgba(27,23,18,0.25)", display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden" }}>
          <svg aria-hidden="true" width="80" height="96" viewBox="0 0 80 96" fill="#9db4dd"><circle cx="40" cy="38" r="18" /><path d="M8 96c2-22 16-34 32-34s30 12 32 34z" /></svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
          {[["name", profile.name], ["home base", homeName], ["issued", fmtDate(profile.issuedOn)]].map(([k, v]) => <div key={k} style={{ display: "flex", flexDirection: "column", minWidth: 0 }}><span style={lbl}>{k}</span><span style={{ fontSize: 16, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v.toLowerCase()}</span></div>)}
        </div>
      </div>
      <div style={{ margin: "18px 22px 0", borderTop: "1.5px dotted rgba(27,23,18,0.3)" }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px 16px", padding: "14px 22px 0" }}>
        {[["stamps", stampsCount], ["cities", stats?.cities ?? "—"], ["continents", stats?.continents ?? "—"], ["laps of earth", stats ? stats.earthLaps.toFixed(2) : "—"]].map(([k, v]) => <div key={k} style={{ display: "flex", flexDirection: "column" }}><span style={lbl}>{k}</span><span style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.2 }}>{v}</span></div>)}
      </div>
      <div style={{ marginTop: "auto", padding: "12px 18px 14px", backgroundColor: "rgba(42,89,209,0.06)", borderTop: "1px solid rgba(27,23,18,0.12)", display: "flex", flexDirection: "column", gap: 2, fontFamily: "var(--mono)", fontSize: 11, letterSpacing: "0.06em", color: "#2e281f", overflow: "hidden", whiteSpace: "nowrap" }}>
        <span>{("P<" + (profile.homeCountry ?? "XXX") + mrzName(profile.name) + "<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<").slice(0, 36)}</span>
        <span>{("SKY" + fmtDots(profile.issuedOn).replace(/\./g, "") + (profile.homeCountry ?? "XX") + Math.round(stats?.totalDistanceKm ?? 0) + "KM<" + String(stats?.countries ?? 0).padStart(2, "0") + "<<" + String(flights.length).padStart(2, "0") + "<<<<<<<<<<<<<<").slice(0, 36)}</span>
      </div>
    </div>
  );
  pages.forEach((p, i) => {
    const dates = [...p.arrivals, ...p.departs].map((e) => e.flight.date).sort();
    const a = p.arrivals;
    sheets.push(
      <div className="pp-page" style={{ backgroundImage: BGS[i % BGS.length] }}>
        <div className="pp-head"><span>visas · stamps</span><span>{rangeLabel(dates)}</span></div>
        {a[0] && a[0].kind === "arr" && <div style={{ position: "absolute", left: 12, top: 44 }}><FittedStamp s={a[0].s} boxW={200} boxH={196} tilt={tiltFor(a[0].s.uid)} animate={a[0].s.uid === newestId} /></div>}
        {a[1] && a[1].kind === "arr" && <div style={{ position: "absolute", left: 104, top: 232 }}><FittedStamp s={a[1].s} boxW={206} boxH={190} tilt={tiltFor(a[1].s.uid)} animate={a[1].s.uid === newestId} /></div>}
        {p.departs.map((d, j) => d.kind === "dep" && <div key={d.flight.id} style={{ position: "absolute", ...(j === 0 ? { right: 16, top: 92 } : { left: 22, top: 330 }) }}><DepartedStamp country={d.country} date={d.date} tilt={tiltFor(d.flight.id + "d") / 2} /></div>)}
        <span className="pp-folio">— {String(i + 1).padStart(2, "0")} —</span>
      </div>
    );
  });

  const page = (node: ReactNode, i: number) => {
    const flipped = i < idx;
    return <div key={i} aria-hidden={i !== idx} style={{ position: "absolute", inset: 0, transformOrigin: "left center", transition: "transform 0.8s cubic-bezier(.3,.65,.2,1)", transform: "rotateY(" + (flipped ? -178 : 0) + "deg)", zIndex: flipped ? i + 1 : 100 - i, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>{node}</div>;
  };
  const label = idx === 0 ? "cover" : idx === 1 ? "id page" : idx === flippable ? "next blank page" : "page " + (idx - 1) + " of " + pages.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
      <div style={{ width: 322 * scale + 6, height: 464 * scale }}>
        <div
          role="region" aria-roledescription="passport" aria-label={"passport, " + label}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (dx < -40) next(); else if (dx > 40) prev(); }}
          style={{ position: "relative", width: 322, height: 456, perspective: 1800, transform: "scale(" + scale + ")", transformOrigin: "top left" }}>
          <div aria-hidden="true" style={{ position: "absolute", top: 8, left: 5, width: 322, height: 456, borderRadius: "4px 14px 14px 4px", backgroundColor: "#e3d7bf", border: "1px solid rgba(27,23,18,0.18)", boxShadow: "0 20px 36px rgba(60,40,10,0.22)" }} />
          <div aria-hidden="true" style={{ position: "absolute", top: 4, left: 2, width: 322, height: 456, borderRadius: "4px 14px 14px 4px", backgroundColor: "#ede3cf", border: "1px solid rgba(27,23,18,0.14)" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: "4px 14px 14px 4px", backgroundColor: "#fbf6ea", backgroundImage: "repeating-radial-gradient(circle at 50% 50%, rgba(42,89,209,0.05) 0 1px, rgba(0,0,0,0) 1px 8px)", border: "1px solid rgba(27,23,18,0.2)", boxShadow: "inset 10px 0 14px -10px rgba(60,40,10,0.25)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 28, textAlign: "center", zIndex: 0 }}>
            <div style={{ width: 116, height: 116, borderRadius: "50%", border: "2px dashed rgba(27,23,18,0.3)", display: "flex", alignItems: "center", justifyContent: "center", color: "#5d5446" }}><Plane size={40} strokeWidth={1.4} /></div>
            <span style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.2 }}>{pages.length ? "every stamp so far." : "no stamps yet."}</span>
            <span style={{ fontSize: 14, lineHeight: 1.5, color: "#5d5446" }}>{pages.length ? "plenty of blank pages left. where to next?" : "log a trip abroad and the first stamp lands here."}</span>
            <Link href="/flights/new?from=passport" className="candy candy-blue md" style={{ marginTop: 6, position: "relative", zIndex: 60 }} data-testid="link-log-flight-book"><span aria-hidden="true" className="candy-shine" /><PlusIcon size={16} />log a flight</Link>
          </div>
          {sheets.map((n, i) => page(n, i))}
          {idx < flippable && <button type="button" aria-label="next page" onClick={next} style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "34%", zIndex: 140, border: 0, background: "transparent", cursor: "pointer" }} />}
          {idx > 0 && <button type="button" aria-label="previous page" onClick={prev} style={{ position: "absolute", top: 0, left: 0, height: 300, width: "22%", zIndex: 140, border: 0, background: "transparent", cursor: "pointer" }} />}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, width: "100%", maxWidth: 322 }}>
        <button type="button" className="candy candy-silver" onClick={prev} disabled={idx === 0} aria-label="previous page" style={{ width: 52, height: 48, padding: 0 }} data-testid="button-prev-page"><span aria-hidden="true" className="candy-shine" style={{ left: 10, right: 10, height: 12, top: 3 }} /><ChevronLeft /></button>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 0 }}>
          <span aria-live="polite" style={{ fontSize: 13, fontWeight: 500, color: "var(--muted)" }}>{label}</span>
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "center", maxWidth: 180 }}>{Array.from({ length: total }).map((_, i) => <span key={i} style={{ width: i === idx ? 16 : 6, height: 6, borderRadius: 9999, backgroundColor: i === idx ? "#1d5fd1" : "rgba(27,23,18,0.2)", transition: "width .3s" }} />)}</div>
        </div>
        <button type="button" className="candy candy-silver" onClick={next} disabled={idx >= flippable} aria-label="next page" style={{ width: 52, height: 48, padding: 0 }} data-testid="button-next-page"><span aria-hidden="true" className="candy-shine" style={{ left: 10, right: 10, height: 12, top: 3 }} /><ChevronRight size={20} /></button>
      </div>
    </div>
  );
}
