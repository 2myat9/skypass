import { useEffect, useRef, useState } from "react";
import { ClerkProvider, Show, useClerk, useUser } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Redirect, Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import { useUpdateProfile } from "@workspace/api-client-react";
import { queryClient } from "./lib/queryClient";
import { clearPendingName, getPendingName } from "./lib/pending";
import { useInvalidatePassport, useProfile } from "./lib/queries";
import { ErrorState, Skel } from "./components/ui";
import OpeningGate from "./components/OpeningGate";
import LaunchIntro from "./components/LaunchIntro";
import Welcome from "./pages/Welcome";
import AuthPage from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import PassportPage from "./pages/PassportPage";
import Stats from "./pages/Stats";
import FlightEditor from "./pages/FlightEditor";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const clerkPubKey = publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
function stripBase(path: string): string {
  return basePath && path.startsWith(basePath) ? path.slice(basePath.length) || "/" : path;
}
if (!clerkPubKey) throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");

const appearance = {
  theme: shadcn,
  options: { logoImageUrl: window.location.origin + basePath + "/logo.svg", logoPlacement: "inside" as const, socialButtonsVariant: "blockButton" as const },
  variables: {
    colorPrimary: "#1d5fd1", colorForeground: "#1b1712", colorMutedForeground: "#5d5446", colorDanger: "#b4233f",
    colorBackground: "#fffdf8", colorInput: "#faf6ed", colorInputForeground: "#1b1712", colorNeutral: "#3d362c",
    fontFamily: "Inter, system-ui, sans-serif", borderRadius: "12px",
  },
  elements: {
    rootBox: { width: "100%", maxWidth: 392 },
    cardBox: { width: "100%", maxWidth: 392, borderRadius: 14, border: "0.5px solid #1b1712", boxShadow: "0 10px 22px rgba(60,40,10,0.14)", overflow: "hidden" },
    card: { backgroundColor: "#fffdf8", boxShadow: "none", padding: "22px 20px" },
    footer: { backgroundColor: "#f1ebdf", backgroundImage: "none" },
    headerTitle: { fontSize: 22, fontWeight: 500, letterSpacing: "-0.03em", color: "#1b1712" },
    headerSubtitle: { color: "#5d5446" },
    socialButtonsBlockButton: { borderRadius: 9999, border: "1px solid #626262", backgroundImage: "linear-gradient(#fbfbfb 0%, #ededed 42%, #e4e4e4 100%)", height: 44, color: "#1b1712" },
    socialButtonsBlockButtonText: { fontWeight: 500, color: "#1b1712" },
    formFieldLabel: { color: "#5d5446", fontSize: 12, fontWeight: 500 },
    formFieldInput: { borderRadius: 12, border: "1px solid rgba(27,23,18,0.3)", backgroundColor: "#faf6ed", height: 46, fontSize: 16, color: "#1b1712" },
    formButtonPrimary: { height: 50, borderRadius: 9999, border: "1px solid #221898", color: "#0e0c3a", fontSize: 16, fontWeight: 500, textTransform: "none", backgroundImage: "linear-gradient(#edf4ff 0%, #d6e7ff 18%, #a2c7ff 50%, #99cbf8 80%, #a2d2f7 100%)", boxShadow: "0 8px 18px rgba(40,30,10,0.16), inset 0 -2px 0 rgba(34,24,152,0.16)", textShadow: "0 1px 0 rgba(255,255,255,0.6)" },
    footerActionText: { color: "#5d5446" },
    footerActionLink: { color: "#1d5fd1", fontWeight: 600 },
    dividerLine: { backgroundColor: "rgba(27,23,18,0.15)" },
    dividerText: { color: "#6d6455" },
    identityPreviewEditButton: { color: "#1d5fd1" },
    otpCodeFieldInput: { borderColor: "rgba(27,23,18,0.3)", backgroundColor: "#faf6ed" },
    logoImage: { height: 44 },
  },
};

const localization = {
  signIn: { start: { title: "open your passport", subtitle: "sign in to see your stamps" } },
  signUp: { start: { title: "issue a new passport", subtitle: "free, and only takes a minute" } },
};

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prev = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const unsub = addListener(({ user }) => {
      const id = user?.id ?? null;
      if (prev.current !== undefined && prev.current !== id) qc.clear();
      prev.current = id;
    });
    return unsub;
  }, [addListener, qc]);
  return null;
}

/** Moves a guest name chosen on the welcome screen onto the profile once. */
function PendingNameSync() {
  const { isSignedIn } = useUser();
  const update = useUpdateProfile();
  const invalidate = useInvalidatePassport();
  const mutateRef = useRef(update.mutate);
  mutateRef.current = update.mutate;
  const invRef = useRef(invalidate);
  invRef.current = invalidate;
  const done = useRef(false);
  const [attempt, setAttempt] = useState(0);
  const [syncError, setSyncError] = useState(false);
  useEffect(() => {
    if (!isSignedIn) { done.current = false; setSyncError(false); return; }
    if (done.current) return;
    const n = getPendingName();
    if (!n) return;
    done.current = true;
    mutateRef.current({ data: { name: n } }, {
      onSuccess: () => { clearPendingName(); setSyncError(false); invRef.current(); },
      onError: () => { done.current = false; setSyncError(true); },
    });
  }, [isSignedIn, attempt]);
  return syncError ? <aside role="alert" style={{ padding: 12, textAlign: "center", background: "#fff3c4", color: "#1b1712" }}>
    your name couldn't be saved. <button type="button" onClick={() => setAttempt(n => n + 1)}>try again</button>
  </aside> : null;
}

function Gate({ children, allowIncomplete }: { children: React.ReactNode; allowIncomplete?: boolean }) {
  const profile = useProfile();
  if (profile.isLoading) return <main className="screen"><Skel h={40} w="55%" /><Skel h={64} /><Skel h={420} r={14} /></main>;
  if (profile.isError || !profile.data) return <main className="screen" style={{ justifyContent: "center" }}><ErrorState onRetry={() => profile.refetch()} /></main>;
  if (!allowIncomplete && !profile.data.onboardingComplete) return <Redirect to="/onboarding" />;
  return <>{children}</>;
}

function Protected({ children, allowIncomplete }: { children: React.ReactNode; allowIncomplete?: boolean }) {
  return (
    <>
      <Show when="signed-in"><Gate allowIncomplete={allowIncomplete}>{children}</Gate></Show>
      <Show when="signed-out"><Redirect to="/" /></Show>
    </>
  );
}

function HomeRedirect() {
  const profile = useProfile();
  if (profile.isLoading) return <main className="screen"><Skel h={40} w="55%" /><Skel h={420} r={14} /></main>;
  if (profile.isError || !profile.data) return <main className="screen" style={{ justifyContent: "center" }}><ErrorState onRetry={() => profile.refetch()} /></main>;
  return <Redirect to={profile.data.onboardingComplete ? "/passport" : "/onboarding"} />;
}

function Root() {
  return (
    <>
      <Show when="signed-in"><HomeRedirect /></Show>
      <Show when="signed-out"><Welcome /></Show>
    </>
  );
}

function OnboardingRoute() {
  return (
    <>
      <Show when="signed-in"><Gate allowIncomplete><Onboarding /></Gate></Show>
      <Show when="signed-out"><Redirect to="/" /></Show>
    </>
  );
}

function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={Root} />
      <Route path="/home" component={Root} />
      <Route path="/sign-in/*?">{() => <AuthPage mode="in" />}</Route>
      <Route path="/sign-up/*?">{() => <AuthPage mode="up" />}</Route>
      <Route path="/onboarding" component={OnboardingRoute} />
      <Route path="/passport">{() => <Protected><PassportPage /></Protected>}</Route>
      <Route path="/stats">{() => <Protected><Stats /></Protected>}</Route>
      <Route path="/flights/new">{() => <Protected><FlightEditor /></Protected>}</Route>
      <Route path="/flights/:id/edit">{() => <Protected><FlightEditor /></Protected>}</Route>
      <Route path="/settings">{() => <Protected allowIncomplete><Settings /></Protected>}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={appearance}
      localization={localization}
      signInUrl={basePath + "/sign-in"}
      signUpUrl={basePath + "/sign-up"}
      afterSignOutUrl={basePath + "/"}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <OpeningGate Intro={LaunchIntro}>
          <PendingNameSync />
          <div className="app-shell"><AppRoutes /></div>
        </OpeningGate>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
