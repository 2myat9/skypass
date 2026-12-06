import { CandyLink } from "../components/ui";

export default function NotFound() {
  return (
    <main className="screen screen-enter" style={{ alignItems: "center", justifyContent: "center", textAlign: "center", gap: 18 }}>
      <div aria-hidden="true" style={{ width: 150, height: 150, borderRadius: "50%", border: "3px solid #b4233f", color: "#b4233f", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: "rotate(-12deg)", boxShadow: "inset 0 0 0 6px #f3ebdb, inset 0 0 0 8px #b4233f", textTransform: "uppercase", opacity: 0.9 }}>
        <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.2em" }}>entry refused</span>
        <span style={{ fontSize: 42, fontWeight: 800, lineHeight: 1 }}>404</span>
        <span style={{ fontSize: 8, fontWeight: 600, letterSpacing: "0.1em" }}>no such gate</span>
      </div>
      <h1 className="h1">wrong terminal.</h1>
      <p className="lede">this page isn't on any flight plan.</p>
      <CandyLink href="/" style={{ alignSelf: "stretch" }}>back to my passport</CandyLink>
    </main>
  );
}
