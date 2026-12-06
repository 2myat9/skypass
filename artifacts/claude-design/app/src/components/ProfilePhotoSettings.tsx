import { useRef, useState } from "react";
import { requestProfilePhotoUpload, saveProfilePhoto, useUpdateProfile } from "@workspace/api-client-react";
import { Candy } from "./ui";
import ProfilePhoto from "./ProfilePhoto";
import { errMsg, useInvalidatePassport } from "../lib/queries";

export default function ProfilePhotoSettings({ photoPath, name }: { photoPath: string; name: string }) {
  const input = useRef<HTMLInputElement>(null);
  const update = useUpdateProfile();
  const invalidate = useInvalidatePassport();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const changePhoto = async (file?: File, mode?: "default" | "none") => {
    if (!file && !mode) return;
    setError(null); setMessage(null);
    if (file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size === 0 || file.size > 5 * 1024 * 1024)) {
      setError("choose a JPG, PNG or WebP image under 5 MB."); return;
    }
    setBusy(true);
    try {
      if (file) {
        const upload = await requestProfilePhotoUpload({ size: file.size, contentType: file.type as "image/jpeg" | "image/png" | "image/webp" });
        const result = await fetch(upload.uploadURL, { method: "PUT", body: file, headers: { "Content-Type": file.type }, signal: AbortSignal.timeout(120_000) });
        if (!result.ok) throw new Error("couldn't upload the photo. please try again.");
        await saveProfilePhoto({ objectPath: upload.objectPath });
      } else await update.mutateAsync({ data: { photoPath: mode! } });
      await invalidate();
      setMessage(file ? "your new passport photo is saved." : mode === "none" ? "photo removed." : "default photo restored.");
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  };

  return (
    <section className="photo-settings" aria-labelledby="photo-settings-title" aria-busy={busy}>
      <span className="field-label" id="photo-settings-title">passport photo</span>
      <div className="photo-settings-row">
        <ProfilePhoto photoPath={photoPath} name={name} />
        <div className="photo-settings-actions">
          <Candy variant="silver" className="md" disabled={busy} onClick={() => input.current?.click()} data-testid="button-upload-photo">{busy ? "saving photo…" : "upload your own"}</Candy>
          {photoPath !== "none" && <button type="button" className="photo-text-action" disabled={busy} onClick={() => changePhoto(undefined, "none")} data-testid="button-remove-photo">remove photo</button>}
          {photoPath !== "default" && <button type="button" className="photo-text-action" disabled={busy} onClick={() => changePhoto(undefined, "default")} data-testid="button-default-photo">use default photo</button>}
        </div>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Choose passport photo" data-testid="input-profile-photo" onChange={e => { const file = e.target.files?.[0]; void changePhoto(file); e.target.value = ""; }} />
      <span style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>JPG, PNG or WebP, up to 5 MB. photo changes save automatically and sync with your passport.</span>
      {error && <span className="err-text" role="alert">{error}</span>}
      {message && <span role="status" style={{ fontSize: 13, color: "#1f8a5f" }}>{message}</span>}
    </section>
  );
}
