const KEY = "skypassport.pendingName";
export function getPendingName(): string | null { try { return localStorage.getItem(KEY); } catch { return null; } }
export function setPendingName(v: string) { try { localStorage.setItem(KEY, v); } catch { /* storage unavailable */ } }
export function clearPendingName() { try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ } }
const SKIP_KEY = "skypassport.addTripsLater";
export function setAddTripsLater(skip: boolean) { try { if (skip) localStorage.setItem(SKIP_KEY, "1"); else localStorage.removeItem(SKIP_KEY); } catch { /* optional navigation preference */ } }
export function getAddTripsLater() { try { return localStorage.getItem(SKIP_KEY) === "1"; } catch { return false; } }
