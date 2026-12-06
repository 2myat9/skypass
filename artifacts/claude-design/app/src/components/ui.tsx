import { useEffect, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode, type CSSProperties } from "react";
import { Link, useLocation } from "wouter";
import { ChevronLeft, PassportIcon, PlusIcon, StatsIcon } from "./icons";

type Variant = "blue" | "silver" | "danger";
export function Candy({ variant = "blue", className = "", children, type = "button", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={"candy candy-" + variant + " " + className} {...rest}><span aria-hidden="true" className="candy-shine" />{children}</button>;
}
export function CandyLink({ href, variant = "blue", className = "", children, style, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; variant?: Variant }) {
  return <Link href={href} className={"candy candy-" + variant + " " + className} style={style} {...rest}><span aria-hidden="true" className="candy-shine" />{children}</Link>;
}
export function BackButton({ href, onClick, label = "back" }: { href?: string; onClick?: () => void; label?: string }) {
  const inner = <><span aria-hidden="true" className="candy-shine" /><ChevronLeft /></>;
  if (href) return <Link href={href} aria-label={label} className="candy candy-silver round-btn" data-testid="button-back">{inner}</Link>;
  return <button type="button" aria-label={label} onClick={onClick} className="candy candy-silver round-btn" data-testid="button-back">{inner}</button>;
}
export function RoundLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return <Link href={href} aria-label={label} className="candy candy-silver round-btn" data-testid={"link-" + label.replace(/\s+/g, "-")}><span aria-hidden="true" className="candy-shine" />{children}</Link>;
}
export function StepHeader({ step, back }: { step: number; back?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      {back ?? <span style={{ width: 44, height: 44, flexShrink: 0 }} />}
      <div className="progress">{[1, 2, 3].map((i) => <div key={i} className={i <= step ? "on" : ""} />)}</div>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted)", flexShrink: 0 }}>{step} of 3</span>
    </div>
  );
}
export function Chip({ children, style }: { children: ReactNode; style?: CSSProperties }) { return <span className="chip" style={style}>{children}</span>; }
export function MacWindow({ title, children, bodyStyle, style }: { title: string; children: ReactNode; bodyStyle?: CSSProperties; style?: CSSProperties }) {
  return (
    <div className="win" style={style}>
      <div className="win-bar" aria-hidden="true">
        <span className="dot" style={{ backgroundColor: "#ff5f57" }} />
        <span className="dot" style={{ backgroundColor: "#febc2e" }} />
        <span className="dot" style={{ backgroundColor: "#28c840" }} />
        <span className="title">{title}</span>
      </div>
      <div className="win-body" style={bodyStyle}>{children}</div>
    </div>
  );
}
export function Tile({ value, label, testId }: { value: ReactNode; label: string; testId?: string }) {
  return <div className="tile"><span className="v" data-testid={testId}>{value}</span><span className="l">{label}</span></div>;
}
export function Skel({ w = "100%", h = 16, r = 10, style }: { w?: number | string; h?: number | string; r?: number; style?: CSSProperties }) {
  return <div className="skel" aria-hidden="true" style={{ width: w, height: h, borderRadius: r, ...style }} />;
}
export function ErrorState({ title = "the ink smudged.", message, onRetry }: { title?: string; message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card" style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start", padding: 18, borderStyle: "dashed" }}>
      <div style={{ width: 52, height: 52, borderRadius: "50%", border: "2.5px solid #b4233f", color: "#b4233f", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(-10deg)", fontSize: 9, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}>void</div>
      <span style={{ fontSize: 18, fontWeight: 500 }}>{title}</span>
      <span style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.5 }}>{message ?? "we couldn't reach your passport just now. check your connection and try again."}</span>
      {onRetry && <Candy variant="silver" className="md" onClick={onRetry} data-testid="button-retry">try again</Candy>}
    </div>
  );
}
export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel, busy, error }: { open: boolean; title: string; body: ReactNode; confirmLabel: string; onConfirm: () => void; onCancel: () => void; busy?: boolean; error?: string | null }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="overlay center" onClick={onCancel}>
      <div role="alertdialog" aria-modal="true" aria-label={title} className="sheet" onClick={(e) => e.stopPropagation()}>
        <MacWindow title="are_you_sure">
          <div style={{ padding: "18px 18px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
            <span style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.2 }}>{title}</span>
            <div style={{ fontSize: 14, lineHeight: 1.5, color: "var(--muted)" }}>{body}</div>
            {error && <span className="err-text">{error}</span>}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 4 }}>
              <Candy variant="silver" className="md" onClick={onCancel} disabled={busy} data-testid="button-cancel">keep it</Candy>
              <Candy variant="danger" className="md" onClick={onConfirm} disabled={busy} data-testid="button-confirm">{busy ? "removing…" : confirmLabel}</Candy>
            </div>
          </div>
        </MacWindow>
      </div>
    </div>
  );
}
export function BottomNav() {
  const [loc] = useLocation();
  return (
    <nav aria-label="main" className="bottom-nav">
      <Link href="/passport" className="nav-item" aria-current={loc.startsWith("/passport") ? "page" : undefined} data-testid="link-nav-passport"><PassportIcon />passport</Link>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Link href={"/flights/new?from=" + (loc.startsWith("/stats") ? "stats" : "passport")} className="candy candy-blue nav-fab" aria-label="log a flight" data-testid="link-nav-log"><span aria-hidden="true" className="candy-shine" /><PlusIcon size={22} strokeWidth={2.4} /></Link>
      </div>
      <Link href="/stats" className="nav-item" aria-current={loc.startsWith("/stats") ? "page" : undefined} data-testid="link-nav-stats"><StatsIcon />stats</Link>
    </nav>
  );
}
