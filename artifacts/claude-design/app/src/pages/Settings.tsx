import { useEffect, useRef, useState } from "react";
import { useClerk } from "@clerk/react";
import { useUpdateProfile } from "@workspace/api-client-react";
import { BackButton, Candy, Chip, ErrorState, MacWindow, Skel } from "../components/ui";
import { CountryList } from "../components/pickers";
import ProfilePhotoSettings from "../components/ProfilePhotoSettings";
import { errMsg, useCountryMap, useInvalidatePassport, useProfile } from "../lib/queries";

export default function Settings() {
  const profile = useProfile();
  const countries = useCountryMap();
  const update = useUpdateProfile();
  const invalidate = useInvalidatePassport();
  const { signOut } = useClerk();
  const [name, setName] = useState("");
  const [home, setHome] = useState<string | null>(null);
  const [pickHome, setPickHome] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const init = useRef(false);
  useEffect(() => { if (profile.data && !init.current) { init.current = true; setName(profile.data.name); setHome(profile.data.homeCountry); } }, [profile.data]);

  if (profile.isLoading) return <main className="screen"><Skel h={44} w={44} r={22} /><Skel h={40} w="60%" /><Skel h={200} /></main>;
  if (profile.isError || !profile.data) return <main className="screen"><ErrorState onRetry={() => profile.refetch()} /></main>;
  const dirty = name.trim() !== profile.data.name || home !== profile.data.homeCountry;

  const save = () => {
    setErr(null); setMsg(null);
    if (!name.trim()) { setErr("please enter a name."); return; }
    update.mutate({ data: { name: name.trim().slice(0, 40), ...(home ? { homeCountry: home } : {}) } }, { onSuccess: async () => { await invalidate(); setMsg("saved. your passport has been re-issued."); setPickHome(false); }, onError: (e) => setErr(errMsg(e)) });
  };

  return (
    <main className="screen screen-enter">
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}><BackButton href="/passport" /><Chip style={{ alignSelf: "center" }}>settings</Chip></div>
      <h1 className="h1">passport details</h1>
      <ProfilePhotoSettings photoPath={profile.data.photoPath} name={profile.data.name} />
      <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span className="field-label">name on passport</span>
        <span className="field-box" style={{ cursor: "text" }}><input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} data-testid="input-name" /></span>
      </label>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span className="field-label">home country</span>
        <button type="button" className={"field-box" + (pickHome ? " active" : "")} onClick={() => setPickHome((p) => !p)} data-testid="button-home-country">
          <span className="cc-badge">{home ?? "—"}</span>
          <span style={{ flex: 1, fontSize: 17, fontWeight: 500 }}>{home ? countries.map.get(home)?.name.toLowerCase() ?? home : "not set"}</span>
          <span style={{ fontSize: 13, color: "var(--blue)" }}>{pickHome ? "done" : "change"}</span>
        </button>
        <span style={{ fontSize: 12, color: "var(--muted)" }}>home never gets a stamp and isn't counted in your countries.</span>
      </div>
      {pickHome && (countries.isError ? <ErrorState onRetry={() => countries.refetch()} /> : <CountryList countries={countries.data ?? []} loading={countries.isLoading} value={home} onPick={(c) => { setHome(c.code); setPickHome(false); }} />)}
      {err && <span className="err-text" role="alert">{err}</span>}
      {msg && !dirty && <span role="status" style={{ fontSize: 13, color: "#1f8a5f" }}>{msg}</span>}
      <Candy onClick={save} disabled={!dirty || !name.trim() || update.isPending} data-testid="button-save-settings">{update.isPending ? "saving…" : "save changes"}</Candy>
      <MacWindow title="account" style={{ marginTop: 12 }}>
        <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.5 }}>issued {profile.data.issuedOn.slice(0, 10)}. signing out keeps every stamp safe for next time.</span>
          <Candy variant="silver" className="md" onClick={() => signOut({ redirectUrl: (import.meta.env.BASE_URL || "/") })} data-testid="button-sign-out">sign out</Candy>
        </div>
      </MacWindow>
    </main>
  );
}
