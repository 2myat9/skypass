import assert from "node:assert/strict";
import test from "node:test";
import { isSignupCallback, isSignupReturn, openingDestination, signupReturnUrl } from "./openingEntry.ts";

test("signup completion uses an explicitly marked, base-prefixed onboarding URL", () => {
  assert.equal(signupReturnUrl(""), "/onboarding?signup_complete=1");
  assert.equal(signupReturnUrl("/skypass"), "/skypass/onboarding?signup_complete=1");
  assert.equal(isSignupReturn("/onboarding", "?signup_complete=1"), true);
  assert.equal(isSignupReturn("/onboarding", "?other=value&signup_complete=1"), true);
});

test("normal visits, refreshes and unrelated URLs do not skip the opening", () => {
  assert.equal(isSignupReturn("/onboarding", ""), false);
  assert.equal(isSignupReturn("/onboarding", "?signup_complete=0"), false);
  assert.equal(isSignupReturn("/", "?signup_complete=1"), false);
  assert.equal(isSignupReturn("/sign-up/sso-callback", "?signup_complete=1"), false);
  assert.equal(openingDestination("/", false), "/");
  assert.equal(openingDestination("/passport", true), "/home");
});

test("Clerk callbacks remain under Clerk's control", () => {
  assert.equal(isSignupCallback("/sign-up/sso-callback"), true);
  assert.equal(isSignupCallback("/sign-up/sso-callback/continue"), true);
  assert.equal(isSignupCallback("/sign-up"), false);
  assert.equal(isSignupCallback("/sign-in/sso-callback"), false);
  assert.equal(isSignupCallback("/sign-up/sso-callback-fake"), false);
  for (const path of ["/sign-in", "/sign-up", "/sign-up/verify-email-address", "/sign-up/sso-callback", "/sign-in/sso-callback"]) {
    assert.equal(openingDestination(path, true), null);
    assert.equal(openingDestination(path, false), null);
  }
});
