import { useState } from "react";

export default function ProfilePhoto({ photoPath = "default", name }: { photoPath?: string; name: string }) {
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const source = photoPath === "default"
    ? `${import.meta.env.BASE_URL}default-passport-photo.webp`
    : `${import.meta.env.BASE_URL}api/passport/profile/photo?v=${encodeURIComponent(photoPath)}`;
  const failed = failedPath === photoPath;
  return (
    <div className="profile-photo" data-testid="profile-photo" data-photo-mode={photoPath === "default" || photoPath === "none" ? photoPath : "uploaded"}>
      {photoPath !== "none" && !failed ? (
        <img src={source} alt={`${name}'s passport portrait`} onError={() => setFailedPath(photoPath)} />
      ) : (
        <>
          <svg aria-hidden="true" width="80" height="96" viewBox="0 0 80 96" fill="#9db4dd"><circle cx="40" cy="38" r="18" /><path d="M8 96c2-22 16-34 32-34s30 12 32 34z" /></svg>
          {failed && <span className="profile-photo-error" role="status">photo unavailable</span>}
        </>
      )}
    </div>
  );
}
