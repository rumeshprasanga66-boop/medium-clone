import { firebaseConfig } from "../components/firebase/firebase-config";

export const FIREBASE_AUTH_SETTINGS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;

export function authErrorKey(code?: string): string {
  switch (code) {
    case "auth/invalid-email":
      return "invalidEmail";
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "wrongPassword";
    case "auth/email-already-in-use":
      return "emailInUse";
    case "auth/weak-password":
      return "weakPassword";
    case "auth/unauthorized-domain":
      return "googleUnauthorizedDomain";
    case "auth/popup-blocked":
      return "googlePopupBlocked";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "googleCancelled";
    case "auth/operation-not-allowed":
      return "googleDisabled";
    case "auth/account-exists-with-different-credential":
      return "googleAccountExists";
    case "auth/network-request-failed":
      return "googleNetwork";
    default:
      return "genericError";
  }
}

export function googleAuthMessage(code?: string): string {
  switch (code) {
    case "auth/unauthorized-domain":
      return "Google sign-in is blocked for this domain. Add it to Firebase Authentication → Settings → Authorized domains, then reload. Email and password sign-in works now.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled.";
    case "auth/operation-not-allowed":
      return "Google sign-in is disabled for this Firebase project. Enable the Google provider in Firebase Authentication → Sign-in method.";
    case "auth/account-exists-with-different-credential":
      return "An account with this email already exists. Sign in with email first, then link Google from Settings.";
    case "auth/network-request-failed":
      return "Network error while contacting Google. Check your connection and try again.";
    default:
      return "Google sign-in failed. Please try again, or use email and password.";
  }
}

function matchesDomain(host: string, domain: string) {
  return host === domain || host.endsWith(`.${domain}`);
}

export async function isCurrentDomainAuthorized(): Promise<boolean | null> {
  if (typeof window === "undefined") return null;
  const host = window.location.hostname;
  if (matchesDomain(host, "localhost") || host === "127.0.0.1") return true;

  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/projects?key=${firebaseConfig.apiKey}`
    );
    if (!response.ok) return null;
    const config = await response.json();
    const domains: string[] = config.authorizedDomains || [];
    return domains.some((domain) => matchesDomain(host, domain));
  } catch {
    return null;
  }
}
