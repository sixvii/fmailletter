const PASSCODE_KEY = "app_passcode";
const LOCKED_KEY = "app_locked";

function normalizeStoredPasscode(raw: string | null): string | null {
  if (!raw) return null;

  // Legacy support: older versions allowed passcodes longer than 4 digits.
  // Keep first 4 digits and persist normalized value so all 4-box UIs work.
  const digitsOnly = raw.replace(/\D/g, "");
  if (digitsOnly.length < 4) {
    return raw;
  }

  const normalized = digitsOnly.slice(0, 4);
  if (raw !== normalized) {
    localStorage.setItem(PASSCODE_KEY, normalized);
  }
  return normalized;
}

export function getPasscode(): string | null {
  return normalizeStoredPasscode(localStorage.getItem(PASSCODE_KEY));
}

export function setPasscode(code: string) {
  const normalized = code.replace(/\D/g, "").slice(0, 4);
  localStorage.setItem(PASSCODE_KEY, normalized);
  localStorage.setItem(LOCKED_KEY, "true");
}

export function removePasscode() {
  localStorage.removeItem(PASSCODE_KEY);
  localStorage.removeItem(LOCKED_KEY);
}

export function isPasscodeEnabled(): boolean {
  return !!getPasscode();
}

export function verifyPasscode(input: string): boolean {
  const saved = getPasscode();
  return !!saved && saved === input;
}

export function isAppLocked(): boolean {
  return localStorage.getItem(LOCKED_KEY) === "true" && isPasscodeEnabled();
}

export function unlockApp() {
  localStorage.setItem(LOCKED_KEY, "false");
}

export function lockApp() {
  if (isPasscodeEnabled()) {
    localStorage.setItem(LOCKED_KEY, "true");
  }
}
