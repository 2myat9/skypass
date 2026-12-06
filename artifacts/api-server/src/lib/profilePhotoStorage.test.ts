import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import { ownedPhotoPath } from "./profilePhotoStorage";

const owner = "photo-test-owner";
const hash = createHash("sha256").update(owner).digest("hex");
const id = "ddffcd89-057d-4314-8aef-02612db15ca2";
const upload = `/objects/passport-photo-uploads/${hash}/${id}`;
const saved = `/objects/passport-photos/${hash}/${id}`;

test("temporary uploads and saved portraits have distinct owner-scoped paths", () => {
  assert.equal(ownedPhotoPath(upload, owner, true), true);
  assert.equal(ownedPhotoPath(saved, owner), true);
  assert.equal(ownedPhotoPath(upload, owner), false);
  assert.equal(ownedPhotoPath(saved, owner, true), false);
});

test("another account cannot claim an upload or portrait", () => {
  assert.equal(ownedPhotoPath(upload, "another-owner", true), false);
  assert.equal(ownedPhotoPath(saved, "another-owner"), false);
});

test("default, removal, external URLs, and malformed paths are not stored portraits", () => {
  for (const path of ["default", "none", "", "https://example.com/photo.jpg", `${saved}/../other`, `${saved}?token=anything`, `/objects/passport-photos/${hash}/../../other`, `/objects/uploads/${id}`]) {
    assert.equal(ownedPhotoPath(path, owner), false, path);
    assert.equal(ownedPhotoPath(path, owner, true), false, path);
  }
});
