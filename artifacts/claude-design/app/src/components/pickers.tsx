import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchAirports, getSearchAirportsQueryKey, type Airport, type Country } from "@workspace/api-client-react";
import { MacWindow, Skel, Candy } from "./ui";
import { CloseIcon, SearchIcon } from "./icons";
import { useVisibleViewport } from "../lib/useVisibleViewport";

function useDebounced(v: string, ms = 220) {
  const [d, setD] = useState(v);
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t); }, [v, ms]);
  return d;
}

export function AirportSheet({ title, onPick, onClose, exclude }: { title: string; onPick: (a: Airport) => void; onClose: () => void; exclude?: string }) {
  const [q, setQ] = useState("");
  const dq = useDebounced(q.trim());
  const params = { q: dq };
  const res = useSearchAirports(params, { query: { enabled: dq.length >= 2, queryKey: getSearchAirportsQueryKey(params), staleTime: 60_000 } });
  const inputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useVisibleViewport();
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  const list = (res.data ?? []).filter((a) => a.code !== exclude);
  return createPortal(
    <div ref={viewportRef} className="overlay airport-overlay" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="sheet airport-sheet" onClick={(e) => e.stopPropagation()}>
        <MacWindow title={title}>
          <div style={{ padding: 12, display: "flex", flexShrink: 0, gap: 8, alignItems: "center", borderBottom: "1px solid #efe8da" }}>
            <label className="search-box" style={{ flex: 1, minWidth: 0 }}>
              <SearchIcon />
              <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="city, airport or code" aria-label="search airports" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} data-testid="input-airport-search" />
            </label>
            <button type="button" onClick={onClose} aria-label="close" className="candy candy-silver round-btn"><span aria-hidden="true" className="candy-shine" /><CloseIcon /></button>
          </div>
          <div className="airport-results">
            {dq.length < 2 ? (
              <p style={{ margin: 0, padding: "22px 18px", fontSize: 14, color: "var(--muted)", lineHeight: 1.5 }}>type two letters — try <b>bkk</b>, <b>tokyo</b> or <b>heathrow</b>.</p>
            ) : res.isLoading ? (
              <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>{[0, 1, 2, 3].map((i) => <Skel key={i} h={40} />)}</div>
            ) : res.isError ? (
              <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}><span className="err-text">couldn't search airports.</span><Candy variant="silver" className="md" onClick={() => res.refetch()}>try again</Candy></div>
            ) : list.length === 0 ? (
              <p style={{ margin: 0, padding: "22px 18px", fontSize: 14, color: "var(--muted)" }}>no airports match “{dq}”.</p>
            ) : list.map((a) => (
              <button key={a.code} type="button" className="option-row" onClick={() => onPick(a)} data-testid={"option-airport-" + a.code}>
                <span className="code-chip empty" style={{ borderStyle: "solid", color: "var(--ink)" }}>{a.code}</span>
                <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                  <span style={{ fontSize: 16, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.city.toLowerCase()}, {a.country.toLowerCase()}</span>
                  <span style={{ fontSize: 12, color: "var(--muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</span>
                </span>
              </button>
            ))}
          </div>
        </MacWindow>
      </div>
    </div>,
    document.body
  );
}

export function CountryList({ countries, value, onPick, loading }: { countries: Country[]; value: string | null; onPick: (c: Country) => void; loading?: boolean }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const all = s ? countries.filter((c) => c.name.toLowerCase().includes(s) || c.code.toLowerCase() === s) : countries;
    const sorted = [...all].sort((a, b) => a.name.localeCompare(b.name));
    if (!s && value) { const i = sorted.findIndex((c) => c.code === value); if (i > 0) sorted.unshift(sorted.splice(i, 1)[0]); }
    return sorted;
  }, [countries, q, value]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 0, flex: 1 }}>
      <label className="search-box"><SearchIcon /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="search 250 countries" aria-label="search countries" data-testid="input-country-search" /></label>
      <MacWindow title="countries" bodyStyle={{ maxHeight: 320, overflowY: "auto" }}>
        {loading ? <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>{[0, 1, 2, 3].map((i) => <Skel key={i} h={38} />)}</div>
          : list.length === 0 ? <p style={{ margin: 0, padding: 18, fontSize: 14, color: "var(--muted)" }}>no country called “{q}”.</p>
          : list.slice(0, 80).map((c) => (
            <button key={c.code} type="button" className="option-row" aria-pressed={c.code === value} onClick={() => onPick(c)} data-testid={"option-country-" + c.code}>
              <span className="cc-badge">{c.code}</span>
              <span style={{ flex: 1, fontSize: 16, fontWeight: 500, minWidth: 0 }}>{c.name.toLowerCase()}</span>
              <span style={{ fontSize: 11, color: "var(--muted)" }}>{c.continent.toLowerCase()}</span>
            </button>
          ))}
      </MacWindow>
    </div>
  );
}
