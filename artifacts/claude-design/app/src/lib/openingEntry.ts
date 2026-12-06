export const SIGNUP_COMPLETE_PARAM = "signup_complete";

export function signupReturnUrl(basePath: string) {
  return `${basePath}/onboarding?${SIGNUP_COMPLETE_PARAM}=1`;
}

export function isSignupReturn(path: string, search: string) {
  return path === "/onboarding" && new URLSearchParams(search).get(SIGNUP_COMPLETE_PARAM) === "1";
}

export function isSignupCallback(path: string) {
  return /^\/sign-up\/sso-callback(?:\/|$)/.test(path);
}

export function openingDestination(path: string, signedIn: boolean): string | null {
  // Preserve Clerk's OAuth and email-verification sub-paths.
  if (/^\/sign-(?:in|up)(?:\/|$)/.test(path)) return null;
  return signedIn ? "/home" : "/";
}
