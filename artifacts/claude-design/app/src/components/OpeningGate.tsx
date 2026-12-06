import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { useUser } from "@clerk/react";
import { useLocation } from "wouter";

export function openingDestination(path: string, signedIn: boolean): string | null {
  // Clerk owns these URLs, including OAuth/email-verification sub-paths.
  // Never replace an in-progress sign-in callback with the welcome page.
  if (/^\/sign-(?:in|up)(?:\/|$)/.test(path)) return null;
  return signedIn ? "/home" : "/";
}

export default function OpeningGate({ children, Intro }: {
  children: ReactNode;
  Intro: ComponentType<{ onComplete: () => void }>;
}) {
  const { isLoaded, isSignedIn } = useUser();
  const [location, navigate] = useLocation();
  const initialPath = useRef(location);
  const routed = useRef(false);
  const content = useRef<HTMLDivElement>(null);
  const [finished, setFinished] = useState(false);
  const [prepared, setPrepared] = useState(false);

  useEffect(() => {
    if (!isLoaded || routed.current) return;
    routed.current = true;
    const destination = openingDestination(initialPath.current, !!isSignedIn);
    if (destination !== null) navigate(destination, { replace: true });
    setPrepared(true);
  }, [isLoaded, isSignedIn, navigate]);

  const canEnter = finished && prepared;
  useEffect(() => {
    if (canEnter) content.current?.focus({ preventScroll: true });
  }, [canEnter]);

  return (
    <>
      <div ref={content} inert={!canEnter} aria-hidden={!canEnter || undefined} tabIndex={-1} style={{ outline: "none" }}>
        {children}
      </div>
      {!finished && <Intro onComplete={() => setFinished(true)} />}
      {finished && !prepared && (
        <div className="opening-session-loading" role="status" aria-live="polite">
          <span className="chip">opening your passport…</span>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>just checking where we left off.</p>
        </div>
      )}
    </>
  );
}
