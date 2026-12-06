import { useMemo, useState } from "react";
import { useLocation, useParams, useSearch } from "wouter";
import { useCreateFlight, useUpdateFlight, useDeleteFlight, type FlightInput } from "@workspace/api-client-react";
import { BackButton, Candy, Chip, ConfirmDialog, ErrorState, Skel } from "../components/ui";
import { FlightForm } from "../components/FlightForm";
import { TrashIcon } from "../components/icons";
import { errMsg, useFlights, useInvalidatePassport, useProfile } from "../lib/queries";
import { fmtDate } from "../lib/format";

export default function FlightEditor() {
  const params = useParams<{ id?: string }>();
  const isNew = !params.id || params.id === "new";
  const [, nav] = useLocation();
  const search = useSearch();
  const back = new URLSearchParams(search).get("from") === "stats" ? "/stats" : "/passport";
  const profile = useProfile();
  const flightsQ = useFlights("all");
  const invalidate = useInvalidatePassport();
  const create = useCreateFlight();
  const update = useUpdateFlight();
  const del = useDeleteFlight();
  const [err, setErr] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const flight = useMemo(() => (isNew ? null : flightsQ.data?.find((f) => f.id === params.id) ?? null), [isNew, flightsQ.data, params.id]);

  const onSubmit = (v: FlightInput) => {
    setErr(null);
    if (isNew) create.mutate({ data: v }, { onSuccess: async (f) => { await invalidate(); nav(back === "/stats" ? "/stats" : "/passport?new=" + f.id); }, onError: (e) => setErr(errMsg(e)) });
    else update.mutate({ id: params.id!, data: v }, { onSuccess: async () => { await invalidate(); nav(back); }, onError: (e) => setErr(errMsg(e)) });
  };

  let body;
  if (!isNew && flightsQ.isLoading) body = <div style={{ display: "flex", flexDirection: "column", gap: 14 }}><Skel h={54} /><Skel h={54} /><Skel h={54} /><Skel h={54} r={30} /></div>;
  else if (!isNew && flightsQ.isError) body = <ErrorState onRetry={() => flightsQ.refetch()} />;
  else if (!isNew && !flight) body = <ErrorState title="that page is missing." message="this flight isn't in your logbook anymore — it may have been deleted." />;
  else body = (
    <>
      <FlightForm key={flight?.id ?? "new"} initial={flight} homeCode={profile.data?.homeCountry} submitLabel={isNew ? "stamp it" : "save changes"} busy={create.isPending || update.isPending} error={err} onSubmit={onSubmit} />
      {!isNew && flight && <Candy variant="silver" className="md" onClick={() => setConfirm(true)} style={{ color: "var(--danger)" }} data-testid="button-delete-flight"><TrashIcon size={16} /><span className="lbl">delete flight</span></Candy>}
    </>
  );

  return (
    <main className="screen screen-enter">
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}><BackButton href={back} /><Chip>{isNew ? "log a flight" : "edit flight"}</Chip></div>
      <h1 className="h1">{isNew ? "where did you land?" : flight ? flight.from + " → " + flight.to : "edit flight"}</h1>
      {body}
      <ConfirmDialog open={confirm} title="tear out this flight?" body={flight ? flight.from + " → " + flight.to + ", " + fmtDate(flight.date) + ". any stamp it earned goes too." : ""} confirmLabel="delete" busy={del.isPending} error={err}
        onCancel={() => setConfirm(false)} onConfirm={() => del.mutate({ id: params.id! }, { onSuccess: async () => { await invalidate(); nav(back); }, onError: (e) => setErr(errMsg(e)) })} />
    </main>
  );
}
