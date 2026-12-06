import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, passportProfiles } from "@workspace/db";
import { RequestProfilePhotoUploadBody, RequestProfilePhotoUploadResponse, SaveProfilePhotoBody, SaveProfilePhotoResponse } from "@workspace/api-zod";
import { ownedPhotoPath, photoFile, processPhotoUpload, requestPhotoUpload } from "../lib/profilePhotoStorage";

// Mounted after the passport router's Clerk authentication middleware.
const router: IRouter = Router();

router.post("/profile/photo/upload-url", async (req, res): Promise<void> => {
  const parsed = RequestProfilePhotoUploadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Choose a JPG, PNG or WebP image under 5 MB." }); return; }
  res.json(RequestProfilePhotoUploadResponse.parse(await requestPhotoUpload(res.locals.userId)));
});

router.post("/profile/photo", async (req, res): Promise<void> => {
  const parsed = SaveProfilePhotoBody.safeParse(req.body);
  const userId: string = res.locals.userId;
  if (!parsed.success || !ownedPhotoPath(parsed.data.objectPath, userId, true)) {
    res.status(400).json({ error: "That photo upload does not belong to your passport." }); return;
  }
  let photo: Awaited<ReturnType<typeof processPhotoUpload>>;
  try {
    photo = await processPhotoUpload(parsed.data.objectPath, userId);
  } catch (err) {
    req.log.warn({ err }, "Unable to process passport photo");
    res.status(400).json({ error: "Couldn't save this photo. Choose a still JPG, PNG or WebP under 5 MB and try again." }); return;
  }
  await db.insert(passportProfiles).values({ userId }).onConflictDoNothing();
  const [previous] = await db.select().from(passportProfiles).where(eq(passportProfiles.userId, userId));
  let profile;
  try {
    [profile] = await db.update(passportProfiles).set({ photoPath: photo.objectPath, updatedAt: new Date() })
      .where(eq(passportProfiles.userId, userId)).returning();
  } catch (err) {
    await photoFile(photo.objectPath).delete({ ignoreNotFound: true }).catch(cleanupError => req.log.warn({ err: cleanupError }, "Unable to clean up unused portrait"));
    throw err;
  }
  await photo.temporaryFile.delete({ ignoreNotFound: true }).catch(err => req.log.warn({ err }, "Unable to clean up temporary photo"));
  if (previous && ownedPhotoPath(previous.photoPath, userId)) {
    await photoFile(previous.photoPath).delete({ ignoreNotFound: true }).catch(err => req.log.warn({ err }, "Unable to clean up replaced portrait"));
  }
  res.json(SaveProfilePhotoResponse.parse(profile));
});

router.get("/profile/photo", async (req, res): Promise<void> => {
  const userId: string = res.locals.userId;
  const [profile] = await db.select().from(passportProfiles).where(eq(passportProfiles.userId, userId));
  if (!profile || !ownedPhotoPath(profile.photoPath, userId)) { res.sendStatus(404); return; }
  const file = photoFile(profile.photoPath);
  const [exists] = await file.exists();
  if (!exists) { res.sendStatus(404); return; }
  res.set({ "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store", Vary: "Cookie" });
  const stream = file.createReadStream();
  stream.on("error", err => {
    req.log.warn({ err }, "Unable to read passport photo");
    if (!res.headersSent) { res.removeHeader("Content-Type"); res.sendStatus(503); }
    else res.destroy();
  });
  res.on("close", () => stream.destroy());
  stream.pipe(res);
});

export default router;
