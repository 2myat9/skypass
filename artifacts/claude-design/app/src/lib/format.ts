const MON = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
export const MONTHS_LONG = ["january","february","march","april","may","june","july","august","september","october","november","december"];
const pad = (n: number) => String(n).padStart(2, "0");

export function parseYmd(s: string) {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return { y, m, d };
}
export const monShort = (m: number) => MON[m - 1] ?? "";
export function fmtDate(s: string) { const { y, m, d } = parseYmd(s); return pad(d) + " " + MON[m - 1] + " " + y; }
export function fmtDayMon(s: string) { const { m, d } = parseYmd(s); return pad(d) + " " + MON[m - 1]; }
export function fmtDots(s: string) { const { y, m, d } = parseYmd(s); return pad(d) + "." + pad(m) + "." + String(y).slice(2); }
export function fmtMonYear(s: string) { const { y, m } = parseYmd(s); return MON[m - 1] + " " + y; }
export function fmtKm(n: number) { return Math.round(n).toLocaleString("en-US"); }
export function fmtK(n: number) { return n >= 10000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : fmtKm(n); }
export function fmtDuration(min: number) {
  if (min < 60) return "≈ " + Math.round(min) + " min";
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  if (h >= 20) return "≈ " + Math.round(min / 60) + " h";
  return "≈ " + h + "h " + pad(m) + "m";
}
export function todayYmd() { const t = new Date(); return t.getFullYear() + "-" + pad(t.getMonth() + 1) + "-" + pad(t.getDate()); }
export function hashSeed(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>>0; }
export function tiltFor(id: string) { return (hashSeed(id) % 2401) / 100 - 12; }
export function rangeLabel(dates: string[]) {
  if (!dates.length) return "";
  const a = parseYmd(dates[0]), b = parseYmd(dates[dates.length - 1]);
  if (a.y === b.y && a.m === b.m) return MON[a.m - 1] + " " + a.y;
  if (a.y === b.y) return MON[a.m - 1] + " – " + MON[b.m - 1] + " " + a.y;
  return MON[a.m - 1] + " " + String(a.y).slice(2) + " – " + MON[b.m - 1] + " " + String(b.y).slice(2);
}
