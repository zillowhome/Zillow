import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import PasswordInput from "../components/PasswordInput";

export default function ResetPasswordPage() {
  const mode = new URLSearchParams(window.location.hash.slice(1) + window.location.search).get(
    "type"
  )
    ? "set"
    : "request";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) {
      setError("We couldn't send the reset email. Please check the address and try again.");
      return;
    }
    setSent(true);
  };

  const setNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setError(
        "That reset link has expired or was already used. Request a fresh email below."
      );
      return;
    }
    setDone(true);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        {mode === "set" ? (
          done ? (
            <div className="flex flex-col items-center gap-3 text-center">
              <CheckCircle2 className="h-10 w-10 text-accent-500" />
              <h1 className="text-2xl font-extrabold text-neutral-900">Password updated</h1>
              <p className="text-sm text-neutral-500">
                Your new password is ready to use.
              </p>
              <Link
                to="/account"
                className="mt-2 w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition hover:bg-primary-700"
              >
                Go to my account
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-extrabold text-neutral-900">Choose a new password</h1>
              <p className="mt-1 text-sm text-neutral-500">
                Enter the new password for your account.
              </p>
              <form onSubmit={setNewPassword} className="mt-6 space-y-4">
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold text-neutral-700">
                    New password
                  </span>
                  <PasswordInput
                    value={password}
                    onChange={setPassword}
                    autoComplete="new-password"
                    minLength={6}
                  />
                  <span className="mt-1 block text-xs text-neutral-400">
                    At least 6 characters.
                  </span>
                </label>
                {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition hover:bg-primary-700 disabled:opacity-60"
                >
                  {busy ? "Updating…" : "Update password"}
                </button>
              </form>
            </>
          )
        ) : sent ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <CheckCircle2 className="h-10 w-10 text-accent-500" />
            <h1 className="text-2xl font-extrabold text-neutral-900">Check your email</h1>
            <p className="text-sm text-neutral-500">
              We sent a password reset link to <span className="font-semibold">{email}</span>.
              Click the link in the email to choose a new password.
            </p>
            <Link
              to="/login"
              className="mt-2 text-sm font-semibold text-primary-600 hover:text-primary-700"
            >
              ← Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold text-neutral-900">Forgot password?</h1>
            <p className="mt-1 text-sm text-neutral-500">
              Enter the email on your account and we'll send you a reset link.
            </p>
            <form onSubmit={requestReset} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-neutral-700">Email</span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                />
              </label>
              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition hover:bg-primary-700 disabled:opacity-60"
              >
                {busy ? "Sending…" : "Send reset link"}
              </button>
            </form>
            <p className="mt-4 text-center text-sm text-neutral-500">
              Remembered it?{" "}
              <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
