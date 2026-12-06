import { createHash, randomUUID } from "node:crypto";
import { Storage } from "@google-cloud/storage";
import sharp from "sharp";

// Replit's sidecar supplies storage credentials; no application keys are used.
const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
const storage = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: "external_account",
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: { type: "json", subject_token_field_name: "access_token" },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ownerKey = (userId: string) => createHash("sha256").update(userId).digest("hex");
const objectPattern = /^\/objects\/(passport-photo-uploads|passport-photos)\/[a-f0-9]{64}\/[a-f0-9-]{36}$/;

export function ownedPhotoPath(path: string, userId: string, temporary = false) {
  return objectPattern.test(path) && path.startsWith(`/objects/${temporary ? "passport-photo-uploads" : "passport-photos"}/${ownerKey(userId)}/`);
}

export function photoFile(path: string) {
  if (!objectPattern.test(path)) throw new Error("Invalid photo path");
  const directory = process.env.PRIVATE_OBJECT_DIR;
  if (!directory) throw new Error("Photo storage is not configured");
  const [bucket, ...prefix] = directory.replace(/^\/+|\/+$/g, "").split("/");
  return storage.bucket(bucket).file([...prefix, path.slice("/objects/".length)].join("/"));
}

export async function requestPhotoUpload(userId: string) {
  const objectPath = `/objects/passport-photo-uploads/${ownerKey(userId)}/${randomUUID()}`;
  const file = photoFile(objectPath);
  const response = await fetch(`${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      bucket_name: file.bucket.name, object_name: file.name, method: "PUT",
      expires_at: new Date(Date.now() + 900_000).toISOString(),
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Unable to prepare photo upload (${response.status})`);
  const result: unknown = await response.json();
  if (!result || typeof result !== "object" || !("signed_url" in result) || typeof result.signed_url !== "string") {
    throw new Error("Invalid photo upload response");
  }
  return { uploadURL: result.signed_url, objectPath };
}

export async function processPhotoUpload(path: string, userId: string) {
  if (!ownedPhotoPath(path, userId, true)) throw new Error("Invalid photo upload");
  const file = photoFile(path);
  const [metadata] = await file.getMetadata();
  if (!metadata.size || Number(metadata.size) > MAX_PHOTO_BYTES || !["image/jpeg", "image/png", "image/webp"].includes(metadata.contentType ?? "")) {
    throw new Error("Choose a JPG, PNG or WebP image under 5 MB");
  }
  // Pin the checked generation so a concurrent PUT cannot swap in a bigger file.
  const version = file.bucket.file(file.name, { generation: metadata.generation });
  const [buffer] = await version.download();
  if (buffer.length > MAX_PHOTO_BYTES) throw new Error("Image is too large");
  const image = sharp(buffer, { limitInputPixels: 24_000_000, failOn: "error" });
  const info = await image.metadata();
  if (!["jpeg", "png", "webp"].includes(info.format ?? "") || (info.pages ?? 1) > 1) {
    throw new Error("Choose a still JPG, PNG or WebP image");
  }
  // Decode/re-encode pixels, strip metadata, and keep final objects immutable.
  // The temporary signed URL can never overwrite this final saved portrait.
  const normalized = await image.rotate().resize({ width: 960, height: 1200, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
  const objectPath = `/objects/passport-photos/${ownerKey(userId)}/${randomUUID()}`;
  await photoFile(objectPath).save(normalized, { resumable: false, contentType: "image/jpeg", metadata: { cacheControl: "private, no-store" } });
  return { objectPath, temporaryFile: file };
}
