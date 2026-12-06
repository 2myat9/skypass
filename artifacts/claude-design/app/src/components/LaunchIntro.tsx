import { useCallback, useEffect, useRef, useState } from "react";
import { MiniCover, CoverGlobe } from "./PassportCover";
import "./launch-intro.css";

const TOTAL = 5;
const THROW_MS = 440;
const ZOOM_DELAY = 380;
const ZOOM_MS = 950;
const HOLD_MS = 420;
const FADE_MS = 500;

type Phase = "papers" | "reveal" | "zoom" | "exit";

const PAPERS = [
  { w: 290, h: 170, rot: -3, dx: -4, dy: 6, label: "boarding pass" },
  { w: 250, h: 250, rot: 5, dx: 10, dy: -8, label: "packing note" },
  { w: 286, h: 186, rot: -7, dx: -12, dy: -4, label: "postcard" },
  { w: 200, h: 236, rot: 8, dx: 8, dy: 10, label: "luggage tag" },
  { w: 270, h: 200, rot: -2, dx: 0, dy: 0, label: "map scrap" },
];

function prefersReduced() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
function fitScale() {
  const w = window.innerWidth, h = window.innerHeight;
  return Math.max(0.6, Math.min((w * 0.62) / 196, (h * 0.52) / 272, 1.9));
}

function PaperBody({ i }: { i: number }) {
  if (i === 0) return (
    <div className="li-ticket">
      <div className="li-ticket-main">
        <div style={{ display: "flex", justifyContent: "space-between" }}><span className="li-mono">boarding pass</span><span className="li-mono" style={{ color: "var(--maroon)" }}>gate ?</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em" }}>HOME</span>
          <svg width="40" height="12" viewBox="0 0 40 12" aria-hidden="true"><path d="M1 6h34M30 1l6 5-6 5" fill="none" stroke="#1b1712" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em", color: "var(--blue)" }}>???</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: "auto" }}>
          <div><span className="li-mono">passenger</span><div style={{ fontSize: 15, fontWeight: 500 }}>Bee</div></div>
          <div><span className="li-mono">seat</span><div style={{ fontSize: 15, fontWeight: 500 }}>window, always</div></div>
        </div>
      </div>
      <div className="li-ticket-stub"><span className="li-mono" style={{ writingMode: "vertical-rl" }}>keep this</span></div>
      <svg className="li-ticket-paws" viewBox="0 0 290 170" aria-hidden="true" focusable="false">
        {[
          "translate(92 151) rotate(-25) scale(.85)",
          "translate(153 91) rotate(18)",
          "translate(231 35) rotate(-28) scale(.9)",
        ].map(transform => (
          <g key={transform} transform={transform}>
            <ellipse cx="-10" cy="-5" rx="4" ry="5.5" transform="rotate(-28 -10 -5)" />
            <ellipse cx="-4" cy="-13" rx="3.8" ry="5.2" transform="rotate(-9 -4 -13)" />
            <ellipse cx="5" cy="-13" rx="3.8" ry="5.2" transform="rotate(13 5 -13)" />
            <ellipse cx="11" cy="-5" rx="4" ry="5.5" transform="rotate(30 11 -5)" />
            <path d="M-9 5C-8 1-5 0-3-3Q0-7 3-3C5 0 9 1 10 5C12 12 6 14 1 11C-4 14-12 12-9 5Z" />
          </g>
        ))}
      </svg>
    </div>
  );
  if (i === 1) return (
    <div className="li-lined" style={{ height: "100%", padding: "18px 16px", position: "relative" }}>
      <span className="li-tape" />
      <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>packing list</div>
      {["charger (the long one)", "socks, more than you think", "face wash (don't forget this time)", "room for snacks to bring back", "heated eye patches"].map((t, k) => (
        <div key={t} style={{ display: "flex", alignItems: "flex-start", gap: 8, minHeight: 26, lineHeight: "26px", fontSize: 14, color: "var(--ink-2)" }}>
          <span style={{ width: 12, height: 12, marginTop: 7, flexShrink: 0, border: "1.4px solid var(--ink-2)", borderRadius: 3, display: "grid", placeItems: "center" }}>
            {k < 3 && <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 5.5l2.5 2.5 4.5-6" fill="none" stroke="#1d5fd1" strokeWidth="1.8" strokeLinecap="round" /></svg>}
          </span>
          <span style={{ textDecoration: k < 3 ? "line-through" : "none", textDecorationColor: "rgba(29,95,209,0.6)" }}>{t}</span>
        </div>
      ))}
    </div>
  );
  if (i === 2) return (
    <div className="li-postcard">
      <div className="li-postcard-photo">
        <img src={`${import.meta.env.BASE_URL}htoo-postcard.webp`} alt="Golden Gate Bridge beneath a swirling starry sky" draggable={false} />
      </div>
      <div className="li-postcard-note">
        <div style={{ alignSelf: "flex-end", flexShrink: 0, width: 36, height: 42, border: "1.5px dashed #d0365a", borderRadius: 3, display: "grid", placeItems: "center" }}>
          <CoverGlobe width={26} height={27} strokeWidth={3} />
        </div>
        <div style={{ fontStyle: "italic", fontSize: 16, lineHeight: 1.15, fontWeight: 500, color: "var(--ink-2)" }}>wish you were here</div>
        <div className="li-postcard-from">postcard from Htoo</div>
        <div className="li-blank" /><div className="li-blank" />
      </div>
    </div>
  );
  if (i === 3) return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", padding: "18px 16px", gap: 12, background: "linear-gradient(#fdf0c9, #f6e3ad)", borderRadius: "inherit" }}>
      <span style={{ width: 22, height: 22, borderRadius: "50%", border: "2px solid rgba(27,23,18,0.4)", background: "var(--paper)" }} />
      <span className="li-mono" style={{ color: "var(--maroon)", fontSize: 11 }}>if found, return to</span>
      <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.05em", color: "var(--maroon)" }}>Bee</span>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 4 }}><div className="li-blank" /><div className="li-blank" /></div>
      <span className="li-mono" style={{ marginTop: "auto" }}>fragile: memories</span>
    </div>
  );
  return (
    <div style={{ height: "100%", position: "relative", overflow: "hidden", borderRadius: "inherit", background: "#f1f5f0" }}>
      <svg viewBox="0 0 270 200" width="100%" height="100%" aria-hidden="true">
        <path d="M-20 85 Q5 35 58 54 T127 113 Q151 164 98 189 T-20 174Z" fill="#e1eadb" />
        <path d="M151 117 Q178 72 238 82 T291 154 L288 210 H164Z" fill="#e7ead5" />
        <g fill="none" stroke="#8b9e7a" strokeWidth=".8" opacity=".65">
          {[1, .84, .68, .52, .36, .2].map((s, k) => (
            <g key={k}>
              <path transform={`translate(53 119) scale(${s})`} d="M-90-15 C-72-66-17-76 19-58 S88-9 69 30 17 83-29 64-107 33-90-15Z" />
              <path transform={`translate(228 134) rotate(-20) scale(${s})`} d="M-73-14 C-57-59-12-68 21-49 S80-8 66 28 20 67-16 51-87 20-73-14Z" />
              <path transform={`translate(157 -4) scale(${s})`} d="M-68-12 C-50-47 2-57 32-31 S75 24 38 42-15 44-45 25-83 15-68-12Z" />
            </g>
          ))}
        </g>
        <path d="M-10 39 C55 20 89 79 150 56 S234 17 280 40" fill="none" stroke="#729dc5" strokeWidth="13" />
        <path d="M-10 39 C55 20 89 79 150 56 S234 17 280 40" fill="none" stroke="#b3d4ec" strokeWidth="10" />
        <path d="M92 39l-5 19m13-17-5 19" fill="none" stroke="#fdf8e9" strokeWidth="2" />
        <path d="M-5 175 Q55 135 87 104 T166 91 Q199 83 278 107" fill="none" stroke="#fffdf2" strokeWidth="4" />
        <path d="M-5 175 Q55 135 87 104 T166 91 Q199 83 278 107" fill="none" stroke="#c9bfa6" strokeWidth=".8" />
        <path d="M40 160 C80 110 140 120 200 60" fill="none" stroke="#d0365a" strokeWidth="2" strokeDasharray="3 6" strokeLinecap="round" />
        <circle cx="40" cy="160" r="5" fill="#1b1712" />
        <path d="M200 46 l8 14 h-16z" fill="#7b1e2b" />
        <text x="214" y="64" fontFamily="Geist Mono, monospace" fontSize="10" fill="#5d5446">X</text>
        <g transform="translate(246 24)" stroke="#5d6655" strokeWidth="1" fill="none">
          <path d="M0 19V1m-4 5L0 0l4 6" />
          <text x="0" y="-4" textAnchor="middle" stroke="none" fill="#5d6655" fontFamily="Geist Mono, monospace" fontSize="7">N</text>
        </g>
        <path d="M15 178v4h34v-4m-17 0v4" fill="none" stroke="#5d6655" strokeWidth="1" />
        <text x="16" y="193" fontFamily="Geist Mono, monospace" fontSize="7" fill="#5d6655">1 km</text>
      </svg>
      <span className="li-mono" style={{ position: "absolute", left: 14, top: 12 }}>somewhere new</span>
      <span style={{ position: "absolute", right: 10, bottom: 10, padding: "2px 5px", background: "#f1f5f0e8", borderRadius: 3, fontSize: 14, fontWeight: 500, color: "var(--ink-2)" }}>where to next??</span>
    </div>
  );
}

export default function LaunchIntro({ onComplete }: { onComplete: () => void }) {
  const [cleared, setCleared] = useState(0);
  const [phase, setPhase] = useState<Phase>("papers");
  const [reduced] = useState(prefersReduced);
  const [scale, setScale] = useState(() => (typeof window === "undefined" ? 1 : fitScale()));
  const [announce, setAnnounce] = useState("");
  const exiting = useRef(false);
  const doneRef = useRef(false);
  const timers = useRef<number[]>([]);
  const paperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const drag = useRef<{ id: number; x0: number; y0: number; dx: number; dy: number; t: number; vx: number; vy: number; lx: number; ly: number } | null>(null);
  const moved = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onCompleteRef.current();
  }, []);

  // scroll lock + resize + cleanup
  useEffect(() => {
    const html = document.documentElement, body = document.body;
    const prev = [html.style.overflow, body.style.overflow, body.style.overscrollBehavior];
    html.style.overflow = "hidden"; body.style.overflow = "hidden"; body.style.overscrollBehavior = "none";
    const onResize = () => setScale(fitScale());
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const t = timers.current;
    const papers = paperRefs.current;
    return () => {
      html.style.overflow = prev[0]; body.style.overflow = prev[1]; body.style.overscrollBehavior = prev[2];
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      t.forEach(clearTimeout); t.length = 0;
      papers.forEach(el => el?.getAnimations().forEach(animation => animation.cancel()));
    };
  }, []);

  const startReveal = useCallback(() => {
    setPhase("reveal");
    setAnnounce("all papers cleared. your passport is here.");
    if (reduced) { later(() => setPhase("exit"), 500); later(finish, 700); return; }
    later(() => setPhase("zoom"), ZOOM_DELAY);
    later(() => setPhase("exit"), ZOOM_DELAY + ZOOM_MS + HOLD_MS);
    later(finish, ZOOM_DELAY + ZOOM_MS + HOLD_MS + FADE_MS);
  }, [reduced, finish]);

  const topIndex = PAPERS.length - 1 - cleared; // render last item on top

  const throwPaper = useCallback((dirX: number, dirY: number, fromX = 0, fromY = 0) => {
    if (exiting.current || phase !== "papers") return;
    const idx = PAPERS.length - 1 - cleared;
    const el = paperRefs.current[idx];
    if (!el) return;
    exiting.current = true;
    const p = PAPERS[idx];
    const len = Math.hypot(dirX, dirY) || 1;
    const nx = dirX / len, ny = dirY / len;
    const dist = Math.max(window.innerWidth, window.innerHeight) * 1.25;
    const spin = p.rot + nx * 38 + (Math.random() * 16 - 8);
    const base = `translate(-50%,-50%) translate(${p.dx}px,${p.dy}px)`;
    const ms = reduced ? 160 : THROW_MS;
    el.setAttribute("aria-disabled", "true");
    const anim = reduced
      ? el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: "forwards" })
      : el.animate([
          { transform: `${base} translate(${fromX}px,${fromY}px) rotate(${p.rot + fromX * 0.06}deg)`, opacity: 1 },
          { transform: `${base} translate(${fromX + nx * dist}px,${fromY + ny * dist}px) rotate(${spin}deg)`, opacity: 0.9 },
        ], { duration: ms, easing: "cubic-bezier(.2,.6,.3,1)", fill: "forwards" });
    anim.onfinish = () => {
      exiting.current = false;
      const next = cleared + 1;
      setCleared(next);
      const left = TOTAL - next;
      if (left > 0) {
        setAnnounce(`${left} ${left === 1 ? "paper" : "papers"} left`);
        requestAnimationFrame(() => paperRefs.current[PAPERS.length - 1 - next]?.focus({ preventScroll: true }));
      } else startReveal();
    };
  }, [cleared, phase, reduced, startReveal]);

  const setLive = (el: HTMLDivElement, idx: number, dx: number, dy: number, lift: boolean) => {
    const p = PAPERS[idx];
    el.style.transform = `translate(-50%,-50%) translate(${p.dx + dx}px,${p.dy + dy}px) rotate(${p.rot + dx * 0.06}deg) scale(${lift ? 1.03 : 1})`;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>, idx: number) => {
    if (idx !== topIndex || exiting.current || phase !== "papers" || drag.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.transition = "none";
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, t: performance.now(), vx: 0, vy: 0, lx: e.clientX, ly: e.clientY };
    setLive(e.currentTarget, idx, 0, 0, true);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>, idx: number) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const now = performance.now(), dt = Math.max(1, now - d.t);
    d.vx = d.vx * 0.6 + ((e.clientX - d.lx) / dt) * 0.4;
    d.vy = d.vy * 0.6 + ((e.clientY - d.ly) / dt) * 0.4;
    d.lx = e.clientX; d.ly = e.clientY; d.t = now;
    d.dx = e.clientX - d.x0; d.dy = e.clientY - d.y0;
    if (Math.hypot(d.dx, d.dy) > 6) moved.current = true;
    setLive(e.currentTarget, idx, d.dx, d.dy, true);
  };
  const snapBack = (el: HTMLDivElement, idx: number) => {
    el.style.transition = reduced ? "none" : "transform .5s cubic-bezier(.34,1.56,.64,1)";
    setLive(el, idx, 0, 0, false);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>, idx: number) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const el = e.currentTarget;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    const dist = Math.hypot(d.dx, d.dy);
    const speed = Math.hypot(d.vx, d.vy);
    // Mouse drags need only a small nudge; keep the existing touch threshold.
    const threshold = e.pointerType === "mouse" ? 18 : Math.min(120, window.innerWidth * 0.26);
    if (dist < 6 && e.type === "pointerup") { snapBack(el, idx); return; } // taps handled by click
    if (e.type === "pointerup" && (dist > threshold || (speed > 0.55 && dist > 24))) {
      el.style.transition = "none";
      el.style.transform = "";
      const vx = speed > 0.55 ? d.vx : d.dx, vy = speed > 0.55 ? d.vy : d.dy;
      throwPaper(vx, vy, d.dx, d.dy);
    } else snapBack(el, idx);
  };
  const onClick = (idx: number) => {
    if (idx !== topIndex || moved.current) return;
    throwPaper(idx % 2 ? -1 : 1, -0.35);
  };
  const onKey = (e: React.KeyboardEvent, idx: number) => {
    if (idx !== topIndex) return;
    const map: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], Enter: [1, -0.35], " ": [1, -0.35], Delete: [1, -0.35], Backspace: [-1, -0.35] };
    const v = map[e.key];
    if (v) { e.preventDefault(); throwPaper(v[0], v[1]); }
  };

  const skip = () => {
    if (doneRef.current) return;
    exiting.current = true;
    paperRefs.current.forEach(el => el?.getAnimations().forEach(animation => animation.cancel()));
    timers.current.forEach(clearTimeout); timers.current.length = 0;
    setPhase("exit");
    later(finish, reduced ? 80 : FADE_MS);
  };

  // global Escape to skip
  const skipRef = useRef(skip);
  skipRef.current = skip;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") skipRef.current(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  // focus top paper initially
  useEffect(() => { const id = requestAnimationFrame(() => paperRefs.current[PAPERS.length - 1]?.focus({ preventScroll: true })); return () => cancelAnimationFrame(id); }, []);

  const remaining = TOTAL - cleared;
  const zoomedIn = scale * 1.75;
  const ppScale = phase === "zoom" || phase === "exit" || reduced ? scale : zoomedIn;
  const revealed = phase !== "papers";

  return (
    <div className={`li-root${revealed ? " li-revealed" : ""}${phase === "exit" ? " li-out" : ""}`} role="dialog" aria-modal="true" aria-label="welcome to skypass" data-testid="launch-intro"
      style={reduced ? { transition: "opacity .15s" } : undefined}>
      <span className="li-brand" aria-hidden="true">skypass</span>
      <button type="button" className="li-skip" onClick={skip} data-testid="button-skip-intro">skip</button>
      <div className="li-stage">
        <div className="li-pp" style={{ transform: `scale(${ppScale})`, opacity: revealed ? 1 : 0 }} aria-hidden={!revealed} data-testid="img-intro-passport">
          <MiniCover />
          <div className="li-pp-glint" />
        </div>
        <div className="li-pile" onPointerDownCapture={() => { moved.current = false; }}>
          {PAPERS.map((p, idx) => {
            const gone = idx > topIndex;
            if (gone) return null;
            const isTop = idx === topIndex;
            const s = Math.min(1, (window.innerWidth - 40) / p.w);
            return (
              <div key={idx} ref={(el) => { paperRefs.current[idx] = el; }}
                className={`li-paper${isTop ? (cleared === 0 && !reduced ? " li-hint-nudge" : "") : " li-under"}`}
                role={isTop ? "button" : undefined} tabIndex={isTop ? 0 : -1} aria-hidden={!isTop}
                aria-label={isTop ? `${p.label}. swipe, tap, or press enter to clear. ${remaining} left` : undefined}
                data-testid={`paper-intro-${idx}`}
                style={{ width: p.w * s, height: p.h * s, zIndex: idx, animationName: reduced ? "none" : undefined, transform: `translate(-50%,-50%) translate(${p.dx}px,${p.dy}px) rotate(${p.rot}deg)` }}
                onPointerDown={(e) => onPointerDown(e, idx)} onPointerMove={(e) => onPointerMove(e, idx)}
                onPointerUp={(e) => onPointerUp(e, idx)} onPointerCancel={(e) => onPointerUp(e, idx)} onLostPointerCapture={(e) => onPointerUp(e, idx)}
                onClick={() => onClick(idx)} onKeyDown={(e) => onKey(e, idx)}>
                <div style={{ width: p.w, height: p.h, transform: `scale(${s})`, transformOrigin: "top left", borderRadius: 6, overflow: "visible", position: "relative" }}>
                  <PaperBody i={idx} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="li-hud">
        <p className="li-help">try swiping the papers away</p>
      </div>
      <div className="li-sr" aria-live="polite">{announce}</div>
    </div>
  );
}
