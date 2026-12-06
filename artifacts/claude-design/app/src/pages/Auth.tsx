import { SignIn, SignUp } from "@clerk/react";
import { MiniCover } from "../components/PassportCover";
import { getPendingName } from "../lib/pending";
import { signupReturnUrl } from "../lib/openingEntry";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const signupRedirect = signupReturnUrl(basePath);

export default function AuthPage({ mode }: { mode: "in" | "up" }) {
  const name = getPendingName();
  return (
    <main className="screen screen-enter" style={{ alignItems: "center", gap: 18, paddingTop: 24 }}>
      <div aria-hidden="true" style={{ width: 120, height: 150, position: "relative", flexShrink: 0 }}>
        <div style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%) rotate(-5deg) scale(0.5)", transformOrigin: "top center" }}><MiniCover /></div>
      </div>
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
        <h1 className="h1" style={{ fontSize: 30 }}>{mode === "up" ? "issue my passport" : "welcome back" + (name ? ", " + name : "")}</h1>
        <p className="lede" style={{ fontSize: 15 }}>{mode === "up" ? "one account keeps every stamp safe." : "your stamps are right where you left them."}</p>
      </div>
      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        {mode === "up"
          ? <SignUp routing="path" path={basePath + "/sign-up"} signInUrl={basePath + "/sign-in"} forceRedirectUrl={signupRedirect} fallbackRedirectUrl={signupRedirect} />
          : <SignIn routing="path" path={basePath + "/sign-in"} signUpUrl={basePath + "/sign-up"} signUpForceRedirectUrl={signupRedirect} fallbackRedirectUrl={basePath + "/home"} />}
      </div>
    </main>
  );
}
