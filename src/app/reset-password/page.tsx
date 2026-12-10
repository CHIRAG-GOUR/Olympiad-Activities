"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { verifyPasswordResetCode, confirmPasswordReset } from "firebase/auth";
import { auth } from "@/services/firebase/config";
import { AmbientField } from "@/components/ui/AmbientField";
import { AlertCircle, CheckCircle2 } from "lucide-react";

type State = { kind: "checking" } | { kind: "ready"; email: string } | { kind: "done" } | { kind: "invalid"; message: string };

/** Where the branded reset email lands: checks the one-time code, then sets the new password. */
export default function ResetPasswordPage() {
  const [state, setState] = useState<State>({ kind: "checking" });
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const oob = new URLSearchParams(window.location.search).get("oobCode") || "";
    setCode(oob);
    if (!oob || !auth) return setState({ kind: "invalid", message: "This reset link is incomplete. Ask for a new one from the sign-in page." });
    verifyPasswordResetCode(auth, oob)
      .then((email) => setState({ kind: "ready", email }))
      .catch((err) =>
        setState({
          kind: "invalid",
          message:
            err?.code === "auth/network-request-failed"
              ? "Can't reach the server. Check your connection and reload this page."
              : "This link has expired or was already used. Ask for a new one from the sign-in page.",
        })
      );
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    if (!auth) return;
    setBusy(true);
    setError(null);
    try {
      await confirmPasswordReset(auth, code, password);
      setState({ kind: "done" });
    } catch (err) {
      const c = (err as { code?: string })?.code;
      setError(
        c === "auth/weak-password" || c === "auth/password-does-not-meet-requirements"
          ? "Choose a stronger password: at least 8 characters with letters and numbers."
          : c === "auth/expired-action-code" || c === "auth/invalid-action-code"
          ? "This link has expired. Ask for a new one from the sign-in page."
          : "Couldn't save the new password. Check your connection and try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const input = "w-full h-11 px-3.5 bg-white border border-slate-300 rounded-xl text-sm font-semibold focus:outline-none focus:border-[#2468B2] focus:ring-2 focus:ring-[#2468B2]/20";

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 font-sans text-[#182338]">
      <AmbientField />
      <div className="relative w-full max-w-[440px] bg-white/80 backdrop-blur-xl border border-white rounded-3xl p-7 shadow-[0_24px_60px_-16px_rgba(38,45,90,0.26)]">
        <div className="flex items-center gap-2.5 mb-5">
          <span className="w-10 h-10 rounded-xl bg-[#2468B2] text-white grid place-items-center font-black text-lg" aria-hidden>&Omega;</span>
          <span className="text-[15px] font-black">Olympiad Dashboard</span>
        </div>

        {state.kind === "checking" && <p className="text-sm text-[#667085]">Checking your link…</p>}

        {state.kind === "invalid" && (
          <div className="space-y-4">
            <div role="alert" className="flex gap-2 text-[13px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {state.message}
            </div>
            <Link href="/login?action=forgot" className="block text-center h-11 leading-[44px] bg-[#2468B2] text-white text-sm font-bold rounded-xl">Get a new link</Link>
          </div>
        )}

        {state.kind === "ready" && (
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <h1 className="text-[22px] font-black">Choose a new password</h1>
              <p className="mt-1 text-[13px] text-[#667085]">For <strong>{state.email}</strong></p>
            </div>
            <div>
              <label htmlFor="np" className="block text-[12px] font-bold text-[#475569] mb-1 uppercase tracking-wider">New password</label>
              <input id="np" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
            </div>
            <div>
              <label htmlFor="np2" className="block text-[12px] font-bold text-[#475569] mb-1 uppercase tracking-wider">Type it again</label>
              <input id="np2" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} />
            </div>
            {error && <div role="alert" className="text-[13px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">{error}</div>}
            <button type="submit" disabled={busy} className="w-full h-11 bg-[#2468B2] hover:bg-[#1C5190] text-white text-sm font-bold rounded-xl disabled:opacity-60">
              {busy ? "Saving…" : "Save new password"}
            </button>
          </form>
        )}

        {state.kind === "done" && (
          <div className="space-y-4">
            <div role="status" className="flex gap-2 text-[13px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              Your password is changed. Sign in with the new one.
            </div>
            <Link href="/login?as=staff" className="block text-center h-11 leading-[44px] bg-[#2468B2] text-white text-sm font-bold rounded-xl">Go to sign in</Link>
          </div>
        )}
      </div>
    </div>
  );
}
