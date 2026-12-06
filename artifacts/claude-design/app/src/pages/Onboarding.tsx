import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useUpdateProfile, useCreateFlight, useUpdateFlight, useDeleteFlight, type Flight, type FlightInput } from "@workspace/api-client-react";
import { BackButton, Candy, Chip, ConfirmDialog, ErrorState, MacWindow, Skel, StepHeader } from "../components/ui";
import { CountryList } from "../components/pickers";
import { FlightForm } from "../components/FlightForm";
import { ArrowRight, PencilIcon, PlusIcon, TrashIcon } from "../components/icons";
import { errMsg, sortFlights, useCountryMap, useFlights, useInvalidatePassport, useProfile } from "../lib/queries";
import { fmtDate, fmtKm } from "../lib/format";
import { getAddTripsLater, setAddTripsLater } from "../lib/pending";

export default function Onboarding() {
  const [, nav] = useLocation();
  const profile = useProfile();
  const countries = useCountryMap();
  const flightsQ = useFlights("all");
  const invalidate = useInvalidatePassport();
  const updateProfile = useUpdateProfile();
  const createFlight = useCreateFlight();
  const updateFlight = useUpdateFlight();
  const deleteFlight = useDeleteFlight();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [home, setHome] = useState<string | null>(null);
  const [editing, setEditing] = useState<Flight | null>(null);
  const [toDelete, setToDelete] = useState<Flight | null>(null);
  const [error, setError] = useState<string | null>(null);
  const homeCode = home ?? profile.data?.homeCountry ?? null;
  const flights = useMemo(() => sortFlights(flightsQ.data), [flightsQ.data]);
  const countriesVisited = new Set(flights.filter(f => f.toAirport.countryCode !== homeCode).map(f => f.toAirport.countryCode)).size;
  const busy = createFlight.isPending || updateFlight.isPending || updateProfile.isPending;

  if (profile.isLoading) return <main className="screen"><Skel h={44} /><Skel h={300} /></main>;
  if (profile.isError || !profile.data) return <main className="screen"><ErrorState onRetry={() => profile.refetch()} /></main>;

  const finish = () => {
    if (!homeCode) return;
    setError(null);
    updateProfile.mutate({ data: { homeCountry: homeCode, onboardingComplete: true } }, {
      onSuccess: async () => { setAddTripsLater(false); await invalidate(); nav("/passport?fresh=1"); },
      onError: e => setError(errMsg(e)),
    });
  };
  const saveHome = () => {
    if (!homeCode) return;
    if (getAddTripsLater()) { finish(); return; }
    setError(null);
    updateProfile.mutate({ data: { homeCountry: homeCode } }, {
      onSuccess: async () => { await invalidate(); setStep(2); },
      onError: e => setError(errMsg(e)),
    });
  };
  const saveFlight = (data: FlightInput) => {
    setError(null);
    const callbacks = {
      onSuccess: async () => { await invalidate(); setEditing(null); setStep(3); },
      onError: (e: unknown) => setError(errMsg(e)),
    };
    if (editing) updateFlight.mutate({ id: editing.id, data }, callbacks);
    else createFlight.mutate({ data }, callbacks);
  };
  const back = () => {
    setError(null);
    if (editing) { setEditing(null); setStep(3); }
    else setStep(step === 3 ? 2 : 1);
  };

  return (
    <main className="screen screen-enter">
      <StepHeader step={editing ? 2 : step} back={step > 1
        ? <BackButton onClick={back} />
        : <BackButton href="/settings" label="passport details" />} />
      {step === 1 && (
        <>
          <div style={intro}>
            <Chip>home base</Chip>
            <h1 className="h1">where's home?</h1>
            <p className="lede">your first trip starts from here. it won't count as a stamp, but it goes on your id page.</p>
          </div>
          {countries.isError ? <ErrorState onRetry={() => countries.refetch()} />
            : <CountryList countries={countries.data ?? []} loading={countries.isLoading} value={homeCode} onPick={c => setHome(c.code)} />}
          {error && <p className="err-text" role="alert">{error}</p>}
          <div style={footer}>
            <Candy onClick={saveHome} disabled={!homeCode || busy} data-testid="button-save-home">{busy ? "saving…" : "continue"}</Candy>
            <p style={hint}>you can change this later in settings</p>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <div style={intro}>
            <Chip>{editing ? "edit flight" : `flight ${flights.length + 1}`}</Chip>
            <h1 className="h1">{editing ? "fix the details." : "add a flight"}</h1>
            <p className="lede">where from, where to, and when. add as many as you remember.</p>
          </div>
          <MacWindow title={editing ? "edit_flight" : "new_flight"}>
            <div style={{ padding: 16 }}>
              <FlightForm key={editing?.id ?? "new"} initial={editing} homeCode={homeCode}
                submitLabel={editing ? "save changes" : "add flight"} busy={busy} error={error} onSubmit={saveFlight} />
            </div>
          </MacWindow>
          <button type="button" className="text-link" onClick={flights.length ? () => setStep(3) : finish} disabled={busy} data-testid="button-not-flown">
            {flights.length ? "review my flights" : "i haven't flown this year"}
          </button>
        </>
      )}
      {step === 3 && (
        <>
          <div style={intro}>
            <Chip>almost there</Chip>
            <h1 className="h1">your travels so far</h1>
            <p className="lede">look right? tap a flight to fix it.</p>
          </div>
          <div className="tiles3">
            {[[flights.length, "flights"], [countriesVisited, "countries"], [fmtKm(flights.reduce((n, f) => n + f.distanceKm, 0)), "km flown"]].map(([value, label]) =>
              <div className="tile" key={label} style={{ textAlign: "center" }}><span className="v">{value}</span><span className="l">{label}</span></div>)}
          </div>
          <MacWindow title="flight_log">
            {flightsQ.isLoading ? <div style={{ padding: 16 }}><Skel h={100} /></div>
              : flightsQ.isError ? <ErrorState onRetry={() => flightsQ.refetch()} />
              : flights.map(f => (
                <div key={f.id} className="log-row" style={{ gridTemplateColumns: "68px minmax(0,1fr) auto" }}>
                  <span className="mono" style={{ fontSize: 10 }}>{fmtDate(f.date)}</span>
                  <button type="button" onClick={() => { setEditing(f); setStep(2); setError(null); }}
                    aria-label={`edit ${f.from} to ${f.to}`} style={{ ...rowButton, width: "100%", gap: 6, fontSize: 14 }} data-testid={`button-edit-${f.id}`}>
                    {f.from}<ArrowRight size={13} />{f.to}<PencilIcon size={12} />
                  </button>
                  <button type="button" style={{ ...rowButton, color: "var(--danger)" }} aria-label={`delete ${f.from} to ${f.to}`} onClick={() => setToDelete(f)}><TrashIcon size={16} /></button>
                </div>
              ))}
          </MacWindow>
          <Candy variant="silver" className="md" onClick={() => { setEditing(null); setStep(2); setError(null); }} data-testid="button-add-flight"><PlusIcon size={16} />add another flight</Candy>
          {error && <p className="err-text" role="alert">{error}</p>}
          <div style={footer}>
            <Candy onClick={finish} disabled={busy || flightsQ.isError || flightsQ.isLoading} data-testid="button-finish">{busy ? "binding pages…" : "stamp my passport"}</Candy>
          </div>
        </>
      )}
      <ConfirmDialog open={!!toDelete} title="delete this flight?" body={toDelete ? `${toDelete.from} → ${toDelete.to}, ${fmtDate(toDelete.date)}. its stamp will be removed too.` : ""}
        confirmLabel="delete" busy={deleteFlight.isPending} error={error}
        onCancel={() => setToDelete(null)} onConfirm={() => {
          if (!toDelete) return;
          deleteFlight.mutate({ id: toDelete.id }, { onSuccess: async () => { await invalidate(); setToDelete(null); }, onError: e => setError(errMsg(e)) });
        }} />
    </main>
  );
}

const intro: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 8 };
const footer: React.CSSProperties = { marginTop: "auto", display: "flex", flexDirection: "column", gap: 10 };
const hint: React.CSSProperties = { margin: 0, textAlign: "center", color: "var(--muted)", fontSize: 12 };
const rowButton: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", minWidth: 40, minHeight: 44, border: 0, background: "transparent", cursor: "pointer", fontFamily: "inherit", color: "inherit", padding: 0 };
