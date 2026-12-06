export function CoverGlobe({ width, height, strokeWidth = 1.6 }: { width: number; height: number; strokeWidth?: number }) {
  return (
    <svg aria-hidden="true" width={width} height={height} viewBox="0 0 120 124" fill="none" stroke="#ebc97f" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="60" cy="80" r="40" />
      <ellipse cx="60" cy="80" rx="16" ry="40" />
      <path d="M20 80h80M25.4 60h69.2M25.4 100h69.2" />
      <path d="M33 47 C 24 47, 18 55, 20 65 C 21 70, 25 72, 26.5 68" strokeWidth="3.6" />
      <path d="M33 50.5 C 32 36, 46 27, 60 28 C 68 28.5, 72 31, 74 35 L 74 42.5 A 40 40 0 0 0 33 50.5 Z" fill="#ebc97f" />
      <path d="M81 48.5 c1 3 5 3 6 0 M87 49 c1 3 5 3 6 0.5" fill="#ebc97f" />
      <path d="M70 45 C 68 37, 71 32, 74 31 L 72 23 L 79 28 C 81 28, 83 28, 85 29 L 90 23 L 89 32 C 91 35, 91 41, 89 45 C 86 50, 74 51, 70 45 Z" fill="#ebc97f" />
      <path d="M46 30.5 l1 4.5 M52.5 29 l0.6 4.8 M59 28.6 l0.2 4.8 M74.5 26.5 l1.5 2.5 M87.5 26.5 l-1.5 2.5" stroke="#7b1e2b" strokeWidth="1.4" />
      <path d="M75 39 q2 2 4 0 M82 39 q2 2 4 0 M80.5 42.5 l1 1 l1 -1" stroke="#7b1e2b" strokeWidth="1.4" />
      <path d="M77 41.6 L 71.5 40.6 M77 43.2 L 72 43.6 M85 41.6 L 90 40.6 M85 43.2 L 89.6 43.6" stroke="#7b1e2b" strokeWidth="1" />
    </svg>
  );
}
export function ChipMark({ w, h }: { w: number; h: number }) {
  return <svg aria-hidden="true" width={w} height={h} viewBox="0 0 28 20" fill="none" stroke="#ebc97f" strokeWidth="1.4"><rect x="1" y="1" width="26" height="18" rx="3" /><circle cx="14" cy="10" r="4" /><path d="M1 10h9M18 10h9" /></svg>;
}
/** Small cover used on the welcome + auth screens (196 x 272). */
export function MiniCover({ style }: { style?: React.CSSProperties }) {
  return (
    <div style={{ width: 196, height: 272, borderRadius: "6px 16px 16px 6px", backgroundColor: "#7b1e2b", border: "1px solid #4f0f18", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "26px 18px 18px", color: "#ebc97f", overflow: "hidden", ...style }}>
      <span lang="zh" style={{ fontFamily: "'Noto Serif JP', 'Hiragino Mincho ProN', 'Yu Mincho', serif", fontSize: 19, fontWeight: 600, letterSpacing: "0.32em", marginRight: "-0.32em", lineHeight: 1 }}>環球旅券</span>
      <CoverGlobe width={104} height={107} strokeWidth={2} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.24em", marginRight: "-0.24em", lineHeight: 1 }}>H2B33 PASSPORT</span>
        <ChipMark w={18} h={13} />
      </div>
    </div>
  );
}
