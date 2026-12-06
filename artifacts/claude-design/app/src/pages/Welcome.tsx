import { useEffect, useRef, useState } from "react";
import { MiniCover } from "../components/PassportCover";
import { CandyLink } from "../components/ui";
import { GlobeIcon, PencilIcon, Plane } from "../components/icons";
import { getPendingName, setPendingName, setAddTripsLater } from "../lib/pending";

const nameStyle: React.CSSProperties = { padding: "0 4px", margin: 0, border: 0, borderRadius: "4px 4px 0 0", backgroundColor: "rgba(254,234,61,0.45)", fontFamily: "inherit", fontSize: "clamp(44px, 15vw, 60px)", fontWeight: 500, letterSpacing: "-0.04em", lineHeight: 1.05, color: "#1b1712" };

export default function Welcome() {
  const [name, setName] = useState(() => getPendingName() || "Bee");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const [scale, setScale] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { const f = () => setScale(Math.min(1, Math.min(window.innerWidth, 440) / 390)); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  useEffect(() => { if (editing) inputRef.current?.select(); }, [editing]);
  const commit = () => { const v = draft.trim().slice(0, 16) || name; setName(v); setDraft(v); setPendingName(v); setEditing(false); };

  return (
    <main className="screen-enter" style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ position: "relative", height: 470 * scale, flexShrink: 0 }}>
        <div aria-hidden="true" style={{ position: "absolute", left: "50%", top: 0, width: 390, height: 470, transform: "translateX(-50%) scale(" + scale + ")", transformOrigin: "top center" }}>
          <svg width="390" height="470" viewBox="0 0 390 470" style={{ position: "absolute", inset: 0 }}><path d="M30 380 C 90 250, 160 120, 340 70" fill="none" stroke="#1b1712" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" /></svg>
          <div style={{ position: "absolute", left: 30, top: 330, transform: "rotate(-20deg)" }}><Plane size={28} fill="#fffdf8" stroke="#1b1712" /></div>
          <div style={{ position: "absolute", left: 318, top: 52, transform: "rotate(28deg)" }}><Plane size={34} fill="#fffdf8" stroke="#1b1712" strokeWidth={1.4} /></div>
          <div style={{ position: "absolute", left: 22, top: 70, width: 96, height: 96, borderRadius: "50%", border: "3px solid #d0365a", color: "#d0365a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, transform: "rotate(-14deg)", boxShadow: "inset 0 0 0 4px #f3ebdb, inset 0 0 0 5.5px #d0365a", textTransform: "uppercase", opacity: 0.88 }}>
            <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.18em" }}>japan</span><span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>JP</span><span style={{ fontSize: 7.5, fontWeight: 600, letterSpacing: "0.08em" }}>12 jan 2026</span>
          </div>
          <div style={{ position: "absolute", left: 262, top: 330, padding: "8px 12px", border: "2.5px dashed #1f8a5f", borderRadius: 8, color: "#1f8a5f", transform: "rotate(9deg)", textTransform: "uppercase", display: "flex", flexDirection: "column", gap: 1, opacity: 0.9 }}>
            <span style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.2em" }}>arrival</span><span style={{ fontSize: 17, fontWeight: 800, letterSpacing: "0.01em", lineHeight: 1.1 }}>singapore</span><span style={{ fontSize: 8, fontWeight: 600, letterSpacing: "0.08em" }}>03 mar 2026</span>
          </div>
          <div style={{ position: "absolute", left: 270, top: 150, width: 104, height: 70, borderRadius: "50%", border: "4px double #2a59d1", color: "#2a59d1", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: "rotate(12deg)", textTransform: "uppercase", opacity: 0.85 }}>
            <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: "0.04em", lineHeight: 1 }}>france</span><span style={{ fontSize: 7.5, fontWeight: 600, letterSpacing: "0.1em", marginTop: 3 }}>14 jun 2026</span>
          </div>
          <MiniCover style={{ position: "absolute", left: 97, top: 112, transform: "rotate(-5deg)" }} />
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "0 28px 34px", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10, paddingTop: 8 }}>
          <h1 style={{ margin: 0, fontSize: "clamp(44px, 15vw, 60px)", fontWeight: 500, lineHeight: 1.05, letterSpacing: "-0.04em", display: "flex", alignItems: "baseline", flexWrap: "wrap" }}>
            hey,&nbsp;
            {editing ? (
              <input ref={inputRef} aria-label="your name" type="text" maxLength={16} autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setDraft(name); setEditing(false); } }} onBlur={commit} data-testid="input-welcome-name"
                style={{ ...nameStyle, width: Math.max(2, draft.length + 1) + "ch", maxWidth: "100%", borderBottom: "3px solid #1d5fd1", outline: "none" }} />
            ) : (
              <button type="button" onClick={() => { setDraft(name); setEditing(true); }} aria-label={"your name is " + name + ", tap to change"} title="tap to change your name" data-testid="button-edit-name" style={{ ...nameStyle, position: "relative", borderBottom: "3px dashed rgba(27,23,18,0.35)", cursor: "text" }}>
                {name}<PencilIcon size={16} stroke="#5d5446" style={{ position: "absolute", top: 2, right: -20 }} />
              </button>
            )}
            <span style={{ marginLeft: editing ? 0 : 22 }}>!</span>
          </h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5, color: "#5d5446" }}>
            a little birdie told me you've been traveling a lot this year. why don't we reflect together so we can really marvel at just how much you've ventured out into the world <GlobeIcon size={17} style={{ verticalAlign: "-3px", color: "#1d5fd1" }} />
          </p>
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
          <CandyLink href="/sign-up" onClick={() => setAddTripsLater(false)} data-testid="link-start-passport"><span className="lbl">start my passport</span></CandyLink>
          <CandyLink href="/sign-up" variant="silver" onClick={() => setAddTripsLater(true)} data-testid="link-add-later"><span className="lbl">i'll add trips later</span></CandyLink>
          <a href={import.meta.env.BASE_URL + "sign-in"} className="text-link" style={{ textAlign: "center" }}>already have a passport? sign in</a>
        </div>
      </div>
    </main>
  );
}
