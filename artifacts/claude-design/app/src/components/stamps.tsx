import type { CSSProperties, ReactNode } from "react";
import type { Airport } from "@workspace/api-client-react";
import { PLANE_D } from "./icons";
import { fmtDate, fmtDots, hashSeed, parseYmd, monShort } from "../lib/format";

export const PAGE = "#fbf6ea";
const INK: Record<string, string> = { VN: "#0e7c86", MY: "#8a2f6b", KH: "#2f3485", TH: "#3b3f9e", MM: "#5f7a1e", CN: "#d23c1e", TW: "#2a59d1", JP: "#d0365a", SG: "#1f8a5f", FR: "#2a59d1", IT: "#df6d12", KR: "#6b45c9", AU: "#b7701a" };
const SHEET = ["#0e7c86", "#8a2f6b", "#2f3485", "#3b3f9e", "#5f7a1e", "#d23c1e", "#2a59d1", "#d0365a", "#1f8a5f", "#6b45c9", "#b7701a", "#df6d12"];
export const inkFor = (code: string) => INK[code] ?? SHEET[hashSeed(code) % SHEET.length];

export type StampData = { uid: string; code: string; country: string; date: string; airport: Airport };
const up = (s: string) => s.toUpperCase();
const PlaneSmall = () => <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"><path d={PLANE_D} /></svg>;
const uc: CSSProperties = { textTransform: "uppercase" };

function splitTwo(s: string): [string, string] {
  const w = s.split(/\s+/).filter(Boolean);
  if (w.length <= 1) return [s, ""];
  const mid = Math.ceil(w.length / 2);
  return [w.slice(0, mid).join(" "), w.slice(mid).join(" ")];
}

/* ---------- specific stamps (screen-8 spec + passport pages) ---------- */
function VN({ s }: { s: StampData }) {
  const map: Record<string, [string, string]> = { SGN: ["TÂN SƠN", "NHẤT"], HAN: ["NỘI", "BÀI"], DAD: ["ĐÀ", "NẴNG"] };
  const [l1, l2] = map[s.airport.code] ?? (() => { const [a, b] = splitTwo(up(s.airport.city)); return [a, b || s.airport.code] as [string, string]; })();
  return (
    <svg role="img" aria-label={"vietnam arrival stamp, " + fmtDate(s.date)} width="212" height="148" viewBox="0 0 240 168" fill="none" style={{ overflow: "visible", fontFamily: "Inter, sans-serif" }}>
      <g stroke="#0e7c86" strokeLinejoin="round" strokeLinecap="round">
        <rect x="4" y="4" width="232" height="160" strokeWidth="3.2" />
        <rect x="54" y="42" width="138" height="80" strokeWidth="2.6" />
        <rect x="198" y="134" width="30" height="22" strokeWidth="2" />
        <path d="M222 145 H204 M210 139.5 L204 145 L210 150.5" strokeWidth="2" />
      </g>
      <g fill="#0e7c86" textAnchor="middle">
        <text x="120" y="31" fontFamily="'Noto Serif', Georgia, serif" fontWeight="700" fontSize="14.5" letterSpacing="0.4">VIETNAM · IMMIGRATION</text>
        <text x="123" y="88" fontSize="16" fontWeight="600" letterSpacing="2">{up(fmtDate(s.date))}</text>
        <text transform="translate(38 82) rotate(-90)" fontSize="26" fontWeight="800" letterSpacing="1">33A</text>
        <text transform="translate(207 82) rotate(90)" fontSize="11" fontWeight="700" letterSpacing="0.5">{l1}</text>
        <text transform="translate(221 82) rotate(90)" fontSize="11" fontWeight="700" letterSpacing="0.5">{l2}</text>
      </g>
    </svg>
  );
}
function MY({ s }: { s: StampData }) {
  const id = "my-" + s.uid;
  const micro = "H2B33H2B33H2B33H2B33H2B33H2B33H2B33H";
  return (
    <svg role="img" aria-label={"malaysia arrival stamp, " + fmtDate(s.date)} width="214" height="157" viewBox="0 0 240 176" fill="none" style={{ overflow: "visible", fontFamily: "Inter, sans-serif" }}>
      <defs><path id={id + "l"} d="M33.9 131.1 L115.9 13.1" /><path id={id + "r"} d="M124.1 13.1 L206.1 131.1" /><path id={id + "lm"} d="M18.3 120.3 L100.3 2.3" /><path id={id + "rm"} d="M139.7 2.3 L221.7 120.3" /><path id={id + "bm"} d="M32.0 158.0 L208.0 158.0" /></defs>
      <g stroke="#8a2f6b" strokeWidth="2.4" strokeLinejoin="round">
        <path d="M46.6 121.7 L120 16 L193.4 121.7" />
        <circle cx="38" cy="134" r="15" /><circle cx="202" cy="134" r="15" />
        <path d="M38 149 H202" strokeWidth="1.6" />
        <path d="M71.4 86 H168.6 M44.9 124 H195.1" />
      </g>
      <g fill="#8a2f6b" textAnchor="middle">
        <text fontSize="15" fontWeight="800" letterSpacing="3"><textPath href={"#" + id + "l"} startOffset="55%">MALAYSIA</textPath></text>
        <text fontSize="12" fontWeight="800" letterSpacing="1.5"><textPath href={"#" + id + "r"} startOffset="45%">IMMIGRATION</textPath></text>
        <text fontSize="4.6" fontWeight="600" letterSpacing="0.3"><textPath href={"#" + id + "lm"} startOffset="50%">{micro}</textPath></text>
        <text fontSize="4.6" fontWeight="600" letterSpacing="0.3"><textPath href={"#" + id + "rm"} startOffset="50%">{micro}</textPath></text>
        <text fontSize="4.6" fontWeight="600" letterSpacing="0.3"><textPath href={"#" + id + "bm"} startOffset="50%">H2B33H2B33H2B33H2B33H2B33H2B33H2B33H2B33H2B33H2B33H2</textPath></text>
        <text x="120" y="62" fontSize="11" fontWeight="700" letterSpacing="1">{s.airport.code}</text>
        <text x="120" y="79" fontSize="7.5" fontWeight="700" letterSpacing="0.3">INTERNATIONAL</text>
        <text x="120" y="115" fontSize="15" fontWeight="700" letterSpacing="1">{up(fmtDate(s.date))}</text>
        <text x="120" y="142" fontSize="11" fontWeight="700" letterSpacing="5">MASUK</text>
        <text x="38" y="133" fontSize="7.5" fontWeight="700">H2</text><text x="38" y="142" fontSize="7.5" fontWeight="700">B33</text>
        <text x="202" y="133" fontSize="7.5" fontWeight="700">MY</text><text x="202" y="142" fontSize="7.5" fontWeight="700">01</text>
      </g>
    </svg>
  );
}
function KH({ s }: { s: StampData }) {
  const id = "kh-" + s.uid;
  const pts = [[70.2, 13.9], [149.8, 13.9], [206.1, 70.2], [206.1, 149.8], [149.8, 206.1], [70.2, 206.1], [13.9, 149.8], [13.9, 70.2]];
  const words = ["IMMIGRATION", "IMMIGRATION", "CAMBODIA", "IMMIGRATION", "IMMIGRATION", "IMMIGRATION", "CAMBODIA", "IMMIGRATION"];
  const map: Record<string, [string, string]> = { REP: ["SIEM REAP", "AIRPORT"], PNH: ["PHNOM PENH", "AIRPORT"], KTI: ["TECHO", "AIRPORT"] };
  const [a1, a2] = map[s.airport.code] ?? [up(s.airport.city), "AIRPORT"];
  return (
    <svg role="img" aria-label={"cambodia arrival stamp, " + fmtDate(s.date)} width="196" height="196" viewBox="0 0 220 220" style={{ overflow: "visible", fontFamily: "Inter, sans-serif" }}>
      <defs>{pts.map((p, i) => { const q = pts[(i + 1) % 8]; return <path key={i} id={id + i} d={"M" + p[0] + " " + p[1] + " L" + q[0] + " " + q[1]} />; })}</defs>
      <g fill="#2f3485" textAnchor="middle">
        {words.map((w, i) => <text key={i} fontSize="9.5" fontWeight="600" letterSpacing="0.6"><textPath href={"#" + id + i} startOffset="50%">{w}</textPath></text>)}
        {"CAMBODIA".split("").map((c, i) => <text key={"c" + i} x="48" y={79.6 + i * 9.6} fontSize="9" fontWeight="600">{c}</text>)}
        {"IMMIGRATION".split("").map((c, i) => <text key={"m" + i} x="172" y={65.2 + i * 9.6} fontSize="9" fontWeight="600">{c}</text>)}
        <rect x="93" y="40" width="34" height="34" rx="7" />
        <text x="110" y="96" fontSize="11.5" fontWeight="600">{a1}</text>
        <text x="110" y="110" fontSize="11.5" fontWeight="600">{a2}</text>
        <text x="110" y="161" fontSize="11" fontWeight="700" letterSpacing="0.5">PERMITTED</text>
        <text x="110" y="175" fontSize="9.5" fontWeight="600" letterSpacing="0.5">CODE: H2B33</text>
      </g>
      <svg x="99" y="46" width="22" height="22" viewBox="0 0 24 24" fill={PAGE} stroke={PAGE} strokeWidth="0.6" strokeLinejoin="round"><path d={PLANE_D} /></svg>
      <text x="110" y="138" fill="#c8324a" fontSize="18" fontWeight="600" textAnchor="middle">{up(fmtDate(s.date))}</text>
    </svg>
  );
}
function TW({ s }: { s: StampData }) {
  const id = "tw-" + s.uid;
  const { y, m, d } = parseYmd(s.date);
  const arr: Record<string, string> = { TPE: "桃園機場", TSA: "松山機場", KHH: "高雄機場" };
  const blossom = (cx: number) => (
    <g stroke="#c8324a" strokeWidth="1.6" fill="none">
      {[[0, -6.2], [5.9, -1.9], [3.6, 5], [-3.6, 5], [-5.9, -1.9]].map(([dx, dy], i) => <circle key={i} cx={cx + dx} cy={100 + dy} r="4.6" />)}
      <circle cx={cx} cy="100" r="2.2" fill="#c8324a" />
    </g>
  );
  return (
    <svg role="img" aria-label={"taiwan arrival stamp, " + fmtDate(s.date)} width="188" height="188" viewBox="0 0 200 200" fill="none" style={{ overflow: "visible" }}>
      <defs><path id={id + "t"} d="M30 100 A70 70 0 0 1 170 100" /><path id={id + "b"} d="M18 100 A82 82 0 0 0 182 100" /></defs>
      <g stroke="#2a59d1" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M10.8 82.2 A8.3 8.3 0 0 1 15.5 66.2 A8.3 8.3 0 0 1 23.1 51.4 A8.3 8.3 0 0 1 33.2 38.2 A8.3 8.3 0 0 1 45.6 27.1 A8.3 8.3 0 0 1 59.8 18.4 A8.3 8.3 0 0 1 75.3 12.4 A8.3 8.3 0 0 1 91.7 9.4 A8.3 8.3 0 0 1 108.3 9.4 A8.3 8.3 0 0 1 124.7 12.4 A8.3 8.3 0 0 1 140.2 18.4 A8.3 8.3 0 0 1 154.4 27.1 A8.3 8.3 0 0 1 166.8 38.2 A8.3 8.3 0 0 1 176.9 51.4 A8.3 8.3 0 0 1 184.5 66.2 A8.3 8.3 0 0 1 189.2 82.2" />
        <path d="M9.8 82 H190.2" /><path d="M42.8 82 A60 60 0 0 1 157.2 82" />
        <path d="M189.2 117.8 A8.3 8.3 0 0 1 184.5 133.8 A8.3 8.3 0 0 1 176.9 148.6 A8.3 8.3 0 0 1 166.8 161.8 A8.3 8.3 0 0 1 154.4 172.9 A8.3 8.3 0 0 1 140.2 181.6 A8.3 8.3 0 0 1 124.7 187.6 A8.3 8.3 0 0 1 108.3 190.6 A8.3 8.3 0 0 1 91.7 190.6 A8.3 8.3 0 0 1 75.3 187.6 A8.3 8.3 0 0 1 59.8 181.6 A8.3 8.3 0 0 1 45.6 172.9 A8.3 8.3 0 0 1 33.2 161.8 A8.3 8.3 0 0 1 23.1 148.6 A8.3 8.3 0 0 1 15.5 133.8 A8.3 8.3 0 0 1 10.8 117.8" />
        <path d="M9.8 118 H190.2" /><path d="M42.8 118 A60 60 0 0 0 157.2 118" />
      </g>
      <g fill="#2a59d1" textAnchor="middle">
        <text fontFamily="'Noto Sans TC', 'PingFang TC', sans-serif" fontWeight="700" fontSize="17" letterSpacing="3"><textPath href={"#" + id + "t"} startOffset="50%">歡迎來到臺灣</textPath></text>
        <text fontFamily="'Noto Sans TC', 'PingFang TC', sans-serif" fontWeight="700" fontSize="17" letterSpacing="3"><textPath href={"#" + id + "b"} startOffset="50%">{(arr[s.airport.code] ?? "臺灣機場") + "入境"}</textPath></text>
        <text x="100" y="58" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="700" letterSpacing="1.5">TAIWAN</text>
        <text x="100" y="76" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="700" letterSpacing="1.5">ARRIVED</text>
        <text x="100" y="152" fontFamily="Inter, sans-serif" fontSize="24" fontWeight="800" letterSpacing="2">TW</text>
      </g>
      <text x="100" y="106" fill="#c8324a" fontFamily="Inter, sans-serif" fontSize="17" fontWeight="700" letterSpacing="0.5" textAnchor="middle">{up(monShort(m)) + " " + String(d).padStart(2, "0") + "." + y}</text>
      {blossom(22)}{blossom(178)}
    </svg>
  );
}
function TH({ s }: { s: StampData }) {
  return (
    <div role="img" aria-label={"thailand arrival stamp, " + fmtDate(s.date)} style={{ width: 184, border: "3px solid #3b3f9e", borderRadius: 12, color: "#3b3f9e", overflow: "hidden", ...uc, display: "flex", flexDirection: "column" }}>
      <span style={{ backgroundColor: "#3b3f9e", color: PAGE, textAlign: "center", padding: "4px 0 5px", fontSize: 9, fontWeight: 700, letterSpacing: "0.2em" }}><span lang="th" style={{ fontFamily: "'Noto Sans Thai', Inter, sans-serif", letterSpacing: "0.04em" }}>ขาเข้า</span> · arrival</span>
      <span style={{ textAlign: "center", padding: "8px 10px 2px", fontSize: 28, fontWeight: 800, letterSpacing: "0.01em", lineHeight: 1 }}>thailand</span>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "4px 10px 10px", fontSize: 9, fontWeight: 600, letterSpacing: "0.08em" }}><PlaneSmall />{fmtDate(s.date)}</span>
    </div>
  );
}
function MM({ s }: { s: StampData }) {
  return (
    <div role="img" aria-label={"myanmar arrival stamp, " + fmtDate(s.date)} style={{ width: 136, height: 162, border: "3px solid #5f7a1e", borderRadius: "68px 68px 10px 10px", color: "#5f7a1e", boxShadow: "inset 0 0 0 5px " + PAGE + ", inset 0 0 0 6.5px #5f7a1e", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, paddingTop: 10, ...uc }}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="m12 2.5 2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" /></svg>
      <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>MM</span>
      <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.12em" }}>myanmar</span>
      <span style={{ fontSize: 7, fontWeight: 700, letterSpacing: "0.2em" }}>arrival</span>
      <span style={{ fontSize: 8.5, fontWeight: 600, letterSpacing: "0.08em" }}>{fmtDate(s.date)}</span>
    </div>
  );
}
function CN({ s }: { s: StampData }) {
  return (
    <div role="img" aria-label={"china arrival stamp, " + fmtDate(s.date)} style={{ width: 144, height: 144, border: "5px double #d23c1e", borderRadius: 4, color: "#d23c1e", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, ...uc }}>
      <span lang="zh" style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif", fontSize: 32, fontWeight: 700, letterSpacing: "0.12em", marginRight: "-0.12em", lineHeight: 1 }}>中国</span>
      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.16em" }}><span lang="zh" style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>入境</span> · entry</span>
      <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: "0.22em", marginRight: "-0.22em" }}>china</span>
      <span style={{ fontSize: 8.5, fontWeight: 600, letterSpacing: "0.08em" }}>{fmtDate(s.date)}</span>
    </div>
  );
}
function SG({ s }: { s: StampData }) {
  return (
    <div role="img" aria-label={"singapore arrival stamp, " + fmtDate(s.date)} style={{ padding: "12px 16px", border: "3px dashed #1f8a5f", borderRadius: 10, color: "#1f8a5f", ...uc, display: "flex", flexDirection: "column", gap: 3 }}>
      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.22em" }}>arrival · visitor</span>
      <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: "0.01em", lineHeight: 1.05 }}>singapore</span>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 9, fontWeight: 600, letterSpacing: "0.08em" }}><span>{fmtDate(s.date)}</span><PlaneSmall /></span>
    </div>
  );
}
function FR({ s }: { s: StampData }) {
  return (
    <div role="img" aria-label={"france arrival stamp, " + fmtDate(s.date)} style={{ width: 182, height: 116, borderRadius: "50%", border: "5px double #2a59d1", color: "#2a59d1", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, ...uc }}>
      <span style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.22em" }}>arrivée · arrival</span>
      <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "0.04em", lineHeight: 1 }}>france</span>
      <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: "0.08em" }}>{fmtDate(s.date)}</span>
    </div>
  );
}
function IT({ s }: { s: StampData }) {
  return (
    <div role="img" aria-label={"italy arrival stamp, " + fmtDate(s.date)} style={{ width: 170, padding: "14px 14px 12px", border: "4px double #df6d12", borderRadius: 3, color: "#df6d12", ...uc, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <span style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.24em" }}>ingresso · entry</span>
      <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "0.02em", lineHeight: 1 }}>italy</span>
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 9, fontWeight: 600, letterSpacing: "0.08em" }}><PlaneSmall />{fmtDate(s.date)}</span>
    </div>
  );
}
function Circle({ s, dashed, label, size = 140, border = 3 }: { s: StampData; dashed?: boolean; label: string; size?: number; border?: number }) {
  const ink = inkFor(s.code);
  const name = s.country.length > 16 ? s.country.slice(0, 15) + "." : s.country;
  return (
    <div role="img" aria-label={s.country + " arrival stamp, " + fmtDate(s.date)} style={{ width: size, height: size, borderRadius: "50%", border: border + "px " + (dashed ? "dashed " : "solid ") + ink, color: ink, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, boxShadow: "inset 0 0 0 6px " + PAGE + ", inset 0 0 0 8px " + ink, ...uc, textAlign: "center" }}>
      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.18em", maxWidth: size - 34, lineHeight: 1.15 }}>{name}</span>
      <span style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>{s.code}</span>
      <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: "0.08em" }}>{fmtDate(s.date)}</span>
      <span style={{ fontSize: 7, fontWeight: 700, letterSpacing: "0.2em" }}>{label}</span>
    </div>
  );
}

const REG: Record<string, { w: number; h: number; r: (s: StampData) => ReactNode }> = {
  VN: { w: 212, h: 148, r: (s) => <VN s={s} /> },
  MY: { w: 214, h: 157, r: (s) => <MY s={s} /> },
  KH: { w: 196, h: 196, r: (s) => <KH s={s} /> },
  TW: { w: 188, h: 188, r: (s) => <TW s={s} /> },
  TH: { w: 184, h: 88, r: (s) => <TH s={s} /> },
  MM: { w: 136, h: 162, r: (s) => <MM s={s} /> },
  CN: { w: 144, h: 144, r: (s) => <CN s={s} /> },
  SG: { w: 196, h: 84, r: (s) => <SG s={s} /> },
  FR: { w: 182, h: 116, r: (s) => <FR s={s} /> },
  IT: { w: 170, h: 96, r: (s) => <IT s={s} /> },
  JP: { w: 138, h: 138, r: (s) => <Circle s={s} label="landed" size={138} /> },
  KR: { w: 136, h: 136, r: (s) => <Circle s={s} label="arrival" size={136} dashed border={2.5} /> },
  AU: { w: 140, h: 140, r: (s) => <Circle s={s} label="visitor" dashed /> },
};
const GENERIC = { w: 140, h: 140, r: (s: StampData) => <Circle s={s} label="arrival" /> };

/** Arrival stamp fitted into a box, with a seeded tilt. */
export function FittedStamp({ s, boxW, boxH, tilt, animate }: { s: StampData; boxW: number; boxH: number; tilt: number; animate?: boolean }) {
  const def = REG[s.code] ?? GENERIC;
  const scale = Math.min(1, (boxW - 8) / def.w, (boxH - 8) / def.h);
  return (
    <div style={{ width: boxW, height: boxH, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className={animate ? "stamp-in" : undefined}>
        <div style={{ width: def.w * scale, height: def.h * scale, transform: "rotate(" + tilt.toFixed(1) + "deg)", opacity: 0.9 }}>
          <div style={{ width: def.w, height: def.h, transform: "scale(" + scale + ")", transformOrigin: "top left", display: "flex", alignItems: "center", justifyContent: "center" }}>{def.r(s)}</div>
        </div>
      </div>
    </div>
  );
}

export function DepartedStamp({ country, date, tilt }: { country: string; date: string; tilt: number }) {
  return (
    <div role="img" aria-label={"departed " + country + ", " + fmtDate(date)} style={{ padding: "6px 10px", border: "1.5px solid #3f5f86", borderRadius: 4, color: "#3f5f86", transform: "rotate(" + tilt.toFixed(1) + "deg)", ...uc, display: "inline-flex", flexDirection: "column", gap: 1, opacity: 0.8, maxWidth: 120 }}>
      <span style={{ fontSize: 7, fontWeight: 700, letterSpacing: "0.2em" }}>departed</span>
      <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{country}</span>
      <span style={{ fontFamily: "var(--mono)", fontSize: 8, letterSpacing: "0.04em" }}>{fmtDots(date)}</span>
    </div>
  );
}

export function MiniStamp({ code, country, home }: { code: string; country: string; home?: boolean }) {
  const ink = home ? "#3f5f86" : inkFor(code);
  return (
    <div aria-hidden="true" style={{ flexShrink: 0, width: 58, height: 58, borderRadius: "50%", border: "2px " + (home ? "dashed " : "solid ") + ink, color: ink, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: "rotate(-10deg)", boxShadow: "inset 0 0 0 3px " + PAGE + ", inset 0 0 0 4px " + ink, ...uc }}>
      <span style={{ fontSize: 6, fontWeight: 700, letterSpacing: "0.16em", maxWidth: 46, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{home ? "home" : country}</span>
      <span style={{ fontSize: 17, fontWeight: 800, lineHeight: 1 }}>{code}</span>
    </div>
  );
}
