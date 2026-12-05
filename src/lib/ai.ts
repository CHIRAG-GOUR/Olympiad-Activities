import { getFunctions, httpsCallable } from "firebase/functions";
import { app } from "@/services/firebase/config";

/**
 * Ask Gemini through the `aiGenerate` Cloud Function (routed via Gemini Sentinel).
 * Never call Gemini from the browser: the key would be public. Staff accounts only for now.
 * Throws a FirebaseError whose `message` is safe to show the user as-is, and whose `code` says why:
 * functions/unauthenticated, permission-denied, invalid-argument, resource-exhausted (limit hit),
 * failed-precondition (AI switched off or answer blocked), deadline-exceeded, unavailable.
 */
export async function askAI(prompt: string): Promise<string> {
  if (!app) throw new Error("Firebase is not configured.");
  const call = httpsCallable<{ prompt: string }, { text: string }>(getFunctions(app, "asia-south1"), "aiGenerate");
  return (await call({ prompt })).data.text;
}
