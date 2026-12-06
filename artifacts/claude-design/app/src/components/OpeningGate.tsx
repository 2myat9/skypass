import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { useUser } from "@clerk/react";
import { useLocation, useSearch } from "wouter";
import { isSignupCallback, isSignupReturn, openingDestination, SIGNUP_COMPLETE_PARAM } from "../lib/openingEntry";

export default function OpeningGate({ children, Intro }: {
  children: ReactNode;
  Intro: ComponentType<{ onComplete: () => void }>;
}) {
  const { isLoaded, isSignedIn } = useUser();
  const [location, navigate] = useLocation();
  const search = useSearch();
  const [signupReturn] = useState(() => isSignupReturn(location, search));
  const initialPath = useRef(location);
  const routed = useRef(false);
  const content = useRef<HTMLDivElement>(null);
  const [finished, setFinished] = useState(() => signupReturn || isSignupCallback(location));
  const [prepared, setPrepared] = useState(false);

  useEffect(() => {
    if (!isLoaded || routed.current) return;
    routed.current = true;
    if (signupReturn && !isSignedIn) setFinished(false);
    const destination = signupReturn && isSignedIn
      ? "/onboarding"
      : openingDestination(initialPath.current, !!isSignedIn);
    if (destination !== null) navigate(destination, { replace: true });
    setPrepared(true);
  }, [isLoaded, isSignedIn, navigate, signupReturn]);

  useEffect(() => {
    if (!isLoaded || !isSignupReturn(location, search)) return;
    // A callback can finish through SPA navigation while an intro is mounted.
    if (isSignedIn) setFinished(true);
    // Consume after Clerk's handshake, on both full-page and SPA returns.
    // No persistent flag: the next ordinary refresh must replay the papers.
    const url = new URL(window.location.href);
    url.searchParams.delete(SIGNUP_COMPLETE_PARAM);
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }, [isLoaded, isSignedIn, location, search]);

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
